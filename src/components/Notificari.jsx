import React, { useState, useEffect } from 'react'
import { cheiaServer, starePush, activeazaPush, oprestePush, cheieNoua, eApple, instalata } from '../lib/push.js'
import { checkOwner } from '../lib/db.js'

let evInstalare = null
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); evInstalare = e; window.dispatchEvent(new Event('se-poate-instala')) })

export default function Notificari({ user, T, toast, scurt }) {
  const [s, setS] = useState(''), [run, setRun] = useState(false), [admin, setAdmin] = useState(false), [inst, setInst] = useState(!!evInstalare), [cheie, setCheie] = useState(''), [ascuns, setAscuns] = useState(() => scurt && !!sessionStorage.getItem('notif_ascuns')), [det, setDet] = useState(!scurt)
  const [lipsa, setLipsa] = useState(false)
  const vezi = () => { cheiaServer().then(k => setLipsa(!k), () => {}); starePush().then(setS, () => setS('indisponibil')) }
  useEffect(() => { vezi(); checkOwner(user.email).then(setAdmin, () => {}); const g = () => setInst(true); window.addEventListener('se-poate-instala', g); return () => window.removeEventListener('se-poate-instala', g) }, [user.email])
  const btn = p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const p = { fontSize: 14, lineHeight: 1.5, margin: '0 0 10px', color: T.textMd }
  const act = async () => { setRun(true); try { const r = await activeazaPush(); setS(r); if (r === 'activ') { window.dispatchEvent(new Event('push-schimbat')); toast('Notificările sunt active pe acest aparat') } } catch (e) { console.warn('push:', e); toast('Notificările nu s-au putut activa. Încearcă din nou') } setRun(false) }
  const opr = async () => { await oprestePush(); window.dispatchEvent(new Event('push-schimbat')); setS('inactiv'); toast('Notificările sunt oprite pe acest aparat') }
  if (!s || ascuns || (scurt && ['activ', 'indisponibil', 'refuzat'].includes(s)) || (scurt && s === 'neconfigurat' && !admin)) return null
  if (!det) return (
    <section style={{ display: 'flex', alignItems: 'center', gap: 4, borderBottom: `1px solid ${T.border}` }}>
      <button onClick={() => setDet(true)} style={{ ...btn(), flex: 1, border: 0, padding: '4px 0', color: T.accent, textAlign: 'left' }}>{s === 'instaleaza' ? 'Pune ArchPlan pe ecran, cu notificări' : s === 'neconfigurat' ? 'Pornește notificările pentru echipă' : 'Activează notificările'}</button>
      <button aria-label="Ascunde" onClick={() => { sessionStorage.setItem('notif_ascuns', '1'); setAscuns(true) }} style={{ ...btn(), border: 0, padding: '4px 10px', color: T.textMd, fontSize: 18 }}>×</button>
    </section>)
  return (
    <section style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, color: T.text, marginBottom: scurt ? 0 : 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}><b style={{ flex: 1, fontSize: 15 }}>{s === 'instaleaza' ? 'Pune ArchPlan pe ecranul telefonului' : 'Notificări'}</b>{scurt && <button onClick={() => { sessionStorage.setItem('notif_ascuns', '1'); setAscuns(true) }} style={{ ...btn(), border: 0, padding: '4px 8px', color: T.textMd }}>Închide</button>}</div>
      {s === 'instaleaza' && <><p style={p}>Pe iPhone, notificările și numărul de pe iconiță merg doar din aplicația pusă pe ecran:</p><ol style={{ ...p, paddingLeft: 20 }}><li>În Safari, apasă butonul Partajare (pătratul cu săgeată în sus).</li><li>Alege „Adaugă la ecranul principal”.</li><li>Deschide ArchPlan de pe iconiță, autentifică-te și activează notificările.</li></ol></>}
      {s === 'inactiv' && <><p style={p}>Primești mesajele noi și cu aplicația închisă, iar iconița arată câte ai necitite.</p><button disabled={run} style={btn(true)} onClick={act}>Activează notificările</button></>}
      {s === 'activ' && <><p style={p}>Active pe acest aparat.</p><button style={btn()} onClick={opr}>Oprește pe acest aparat</button></>}
      {s === 'refuzat' && <p style={p}>Sunt blocate din setările telefonului. {eApple() ? 'Deschide Configurări, apoi Notificări, ArchPlan, și permite-le.' : 'Permite-le din setările browserului pentru app.kolectiv.eu.'}</p>}
      {s === 'indisponibil' && <p style={p}>Browserul acesta nu suportă notificări. {eApple() ? 'E nevoie de iOS 16.4 sau mai nou.' : ''}</p>}
      {s === 'neconfigurat' && !admin && <p style={p}>Notificările nu sunt pornite încă de administrator.</p>}
      {lipsa && admin && <div style={{ borderTop: s === 'neconfigurat' ? 0 : `1px solid ${T.border}`, paddingTop: s === 'neconfigurat' ? 0 : 12 }}><b style={{ fontSize: 15 }}>Pornirea notificărilor (administrator)</b><p style={p}>Mai lipsește cheia de trimitere. Se pune o singură dată în Cloudflare, la variabila secretă VAPID_JWK. Nu o trimite nimănui.</p><button style={btn(true)} onClick={async () => { const k = await cheieNoua(); try { await navigator.clipboard.writeText(k); toast('Cheia a fost copiată') } catch { setCheie(k) } }}>Generează și copiază cheia</button>{cheie && <textarea readOnly aria-label="Cheia" value={cheie} onFocus={e => e.target.select()} rows={4} style={{ width: '100%', boxSizing: 'border-box', marginTop: 10, background: T.bg, color: T.text, border: `1px solid ${T.border}`, borderRadius: 8, padding: 10, fontSize: 16 }} />}</div>}
      {inst && !instalata() && <button style={{ ...btn(), marginTop: 10 }} onClick={async () => { evInstalare?.prompt(); evInstalare = null; setInst(false) }}>Instalează aplicația</button>}
    </section>)
}
