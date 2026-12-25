import { ref, update, remove } from 'firebase/database'
import { rtdb, auth } from './firebase.js'

const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
export const instalata = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true
export const eApple = () => APPLE
export const poate = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const disp = () => { let d = localStorage.getItem('archplan_disp'); if (!d) { d = 'd' + [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('archplan_disp', d) } return d }
const sw = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, n) => setTimeout(() => n(new Error('sw')), 6000))])
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export const cheiaServer = async () => { const r = await fetch('/api/push'); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return null; return (await r.json()).cheie }
const abonare = async () => { try { return poate() && Notification.permission === 'granted' ? await (await sw()).pushManager.getSubscription() : null } catch { return null } }

// 'activ' | 'inactiv' | 'refuzat' | 'instaleaza' | 'indisponibil' | 'neconfigurat'
export const starePush = async () => {
  if (APPLE && !instalata()) return 'instaleaza'
  if (!poate()) return 'indisponibil'
  if (Notification.permission === 'denied') return 'refuzat'
  if (!(await cheiaServer().catch(() => null))) return 'neconfigurat'
  return await abonare() ? 'activ' : 'inactiv'
}
export const activeazaPush = async () => {
  if (await Notification.requestPermission() !== 'granted') return 'refuzat'
  const k = await cheiaServer(); if (!k) return 'neconfigurat'
  const r = await sw(), cheie = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  const vechi = await r.pushManager.getSubscription(); if (vechi) await vechi.unsubscribe()
  await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cheie })
  return 'activ'
}
export const oprestePush = async () => { const s = await abonare(); if (s) await s.unsubscribe() }

const cale = (p, uid) => `users/${p.ownerUid || uid}/projects/${p.id}/push/${uid}/${disp()}`
// Aparatul se înscrie la fiecare proiect din care utilizatorul face parte
export const sincronizeazaPush = async (uid, proiecte) => {
  const s = await abonare(), d = s && { e: s.endpoint, p: b64u(s.getKey('p256dh')), a: b64u(s.getKey('auth')) }
  await Promise.all(proiecte.map(p => {
    const v = p._isCollab ? JSON.parse(localStorage.getItem('archplan_push_' + p.id) || 'null') : p.push?.[uid]?.[disp()]
    if ((v?.e || '') === (d?.e || '')) return
    const loc = () => localStorage.setItem('archplan_push_' + p.id, JSON.stringify(d))
    return (d ? update(ref(rtdb, cale(p, uid)), d) : remove(ref(rtdb, cale(p, uid)))).then(loc, () => {})
  }))
}
export const anunta = async (owner, pid, canal, mid) => { try { const t = await auth.currentUser.getIdToken(); await fetch('/api/push', { method: 'POST', keepalive: true, headers: { authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ owner, pid, canal, mid }) }) } catch { /* mesajul rămâne trimis și fără notificare */ } }

export const insigna = async n => {
  try { await (n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.()) } catch { /* nesuportat */ }
  try { await (await caches.open('stare')).put('/__necitite', new Response(String(n))); if (!n) (await (await sw()).getNotifications()).forEach(x => x.close()) } catch { /* nesuportat */ }
}
export const cheieNoua = async () => { const k = await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign'])).privateKey); return JSON.stringify({ x: k.x, y: k.y, d: k.d }) }
