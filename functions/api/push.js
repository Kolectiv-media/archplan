// Cloudflare Pages Function: trimite notificarea unui mesaj către echipa proiectului.
// Nu are cheie de administrator: citește baza cu dreptul celui care a scris mesajul,
// deci regulile Firebase decid ce poate vedea. Singurul secret este VAPID_JWK.
const DB = 'https://archplan-kolectiv-default-rtdb.firebaseio.com'
const CONTACT = 'mailto:office@studiokolectiv.ro'
const GAZDE = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/
const te = new TextEncoder()
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const din = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const lipeste = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o }
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
const cheie = env => { try { const k = JSON.parse(env.VAPID_JWK); return k.d && k.x && k.y ? k : null } catch { return null } }
const publica = k => b64u(lipeste(new Uint8Array([4]), din(k.x), din(k.y)))

const hkdf = async (sare, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sare, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8))
// RFC 8291 (aes128gcm)
export async function cripteaza(text, p256dh, auth) {
  const client = din(p256dh), eu = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', eu.publicKey))
  const comun = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', client, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, eu.privateKey, 256))
  const ikm = await hkdf(din(auth), comun, lipeste(te.encode('WebPush: info\0'), client, pub), 32), sare = crypto.getRandomValues(new Uint8Array(16))
  const k = await hkdf(sare, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(sare, ikm, te.encode('Content-Encoding: nonce\0'), 12)
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt']), lipeste(te.encode(text), new Uint8Array([2]))))
  return lipeste(sare, new Uint8Array([0, 0, 16, 0, 65]), pub, c)
}
export async function semneaza(jwk, endpoint) {
  const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const t = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: CONTACT })))
  return `vapid t=${t}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)))}, k=${publica(jwk)}`
}

export const onRequestGet = ({ env }) => { const k = cheie(env); return json({ cheie: k ? publica(k) : null }) }

export async function onRequestPost({ request, env }) {
  const jwk = cheie(env); if (!jwk) return json({ eroare: 'neconfigurat' }, 503)
  const token = (request.headers.get('authorization') || '').replace(/^Bearer /, '')
  const { owner, pid, canal, mid } = await request.json().catch(() => ({}))
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) || ![owner, pid, canal, mid].every(x => typeof x === 'string' && /^[\w-]{1,128}$/.test(x))) return json({ eroare: 'cerere' }, 400)
  let uid; try { uid = JSON.parse(new TextDecoder().decode(din(token.split('.')[1]))).user_id } catch { return json({ eroare: 'token' }, 401) }
  // Firebase verifică semnătura tokenului și dreptul de acces la fiecare citire
  const cit = async p => { const r = await fetch(`${DB}/${p}.json?auth=${encodeURIComponent(token)}`); if (!r.ok) throw new Error(String(r.status)); return r.json() }
  const P = `users/${owner}/projects/${pid}`; let m, nume, abon, membri
  try { [m, nume, abon, membri] = await Promise.all([cit(`${P}/channels/${canal}/messages/${mid}`), cit(`${P}/name`), cit(`${P}/push`), cit(`projectMembers/${owner}/${pid}`)]) } catch { return json({ eroare: 'acces' }, 403) }
  if (!m || m.uid !== uid || Math.abs(Date.now() - m.createdAt) > 600000) return json({ eroare: 'mesaj' }, 403)
  const echipa = new Set([owner, ...Object.keys(membri || {})]); echipa.delete(uid)
  const corp = JSON.stringify({ t: `${String(m.displayName || 'Mesaj nou').slice(0, 60)}, ${String(nume || '').slice(0, 80)}`, b: String(m.text || '').slice(0, 240), pid })
  const disp = [...echipa].flatMap(u => Object.values(abon?.[u] || {}).slice(0, 8)).filter(d => { try { const e = new URL(d.e); return e.protocol === 'https:' && GAZDE.test(e.hostname) } catch { return false } }).slice(0, 40)
  const rez = await Promise.all(disp.map(async d => { try { return (await fetch(d.e, { method: 'POST', headers: { authorization: await semneaza(jwk, d.e), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' }, body: await cripteaza(corp, d.p, d.a) })).status } catch { return 0 } }))
  return json({ trimise: rez.filter(s => s >= 200 && s < 300).length, din: rez.length })
}
