// Trimis, primit, văzut și necitite. Fiecare utilizator scrie doar confirmările lui.
import { useEffect, useRef, useState } from 'react'
import { ref, onValue, set, update } from 'firebase/database'
import { rtdb } from './firebase.js'
import { insigna, sincronizeazaPush } from './push.js'

export const CANALE = [['general', 'General'], ['cu', 'CU'], ['avize', 'Avize'], ['pt', 'PT'], ['ac', 'Dosar AC']]
export const numeCanal = c => CANALE.find(x => x[0] === c)?.[1] || c
export const ascultaCitit = (uid, cb) => onValue(ref(rtdb, `users/${uid}/citit`), s => cb(s.val() || {}), () => cb({}))
export const titular = (p, uid) => p._isCollab ? p.ownerUid : uid
const conf = (p, uid) => `users/${titular(p, uid)}/projects/${p.id}/receipts/${uid}`
export const marcheazaCitit = (p, uid, canal, t) => Promise.all([
  set(ref(rtdb, `users/${uid}/citit/${p.id}/${canal}`), t).catch(() => {}),
  set(ref(rtdb, `${conf(p, uid)}/c/${canal}`), t).catch(() => {}),
])
export const mesaje = (p, canal) => (canal ? [canal] : CANALE.map(c => c[0])).flatMap(c => Object.entries(p.channels?.[c]?.messages || {}).map(([id, m]) => ({ ...m, id, canal: c, pid: p.id })))
export const necitite = (p, citit, uid, canal) => mesaje(p, canal).filter(m => m.uid !== uid && (m.createdAt || 0) > (citit?.[p.id]?.[m.canal] || 0)).length

// 'trimis' (a ajuns pe server), 'primit' (pe toate telefoanele echipei), 'vazut' (de toți)
export const stareMesaj = (m, p, echipa) => {
  const r = echipa.filter(x => x.uid !== m.uid).map(x => { const c = p.receipts?.[x.uid] || {}; return { ...x, vazut: (c.c?.[m.canal] || 0) >= m.createdAt, primit: (c.p || 0) >= m.createdAt || (c.c?.[m.canal] || 0) >= m.createdAt } })
  return { oameni: r, stare: r.length && r.every(x => x.vazut) ? 'vazut' : r.length && r.every(x => x.primit) ? 'primit' : 'trimis' }
}

// Rulează o singură dată, în aplicație: confirmă primirea, ține numărul de pe iconiță și înscrierea la notificări
export function useMesagerie(user, proiecte, gata, deschide) {
  const [citit, setCitit] = useState(null), scris = useRef({}), [pid, setPid] = useState(0)
  const cb = useRef(deschide); cb.current = deschide
  useEffect(() => { setCitit(null); if (user && gata) return ascultaCitit(user.uid, setCitit) }, [user, gata])
  useEffect(() => {
    if (!user || !gata) return
    for (const p of proiecte) {
      const t = Math.max(0, ...mesaje(p).filter(m => m.uid !== user.uid).map(m => m.createdAt || 0))
      if (t > Math.max(p.receipts?.[user.uid]?.p || 0, scris.current[p.id] || 0)) { scris.current[p.id] = t; update(ref(rtdb, conf(p, user.uid)), { p: t }).catch(() => {}) }
    }
  }, [proiecte, user, gata])
  const n = user && citit ? proiecte.reduce((a, p) => a + necitite(p, citit, user.uid), 0) : 0
  useEffect(() => { if (user && citit) insigna(n) }, [n, user, !citit])
  const ids = proiecte.map(p => p.id).sort().join()
  useEffect(() => { if (!user || !gata || !ids) return; const t = setTimeout(() => sincronizeazaPush(user.uid, proiecte), 1500); return () => clearTimeout(t) }, [ids, user, gata, pid])
  useEffect(() => {
    const g = () => setPid(x => x + 1), m = e => { if (e.data && 'mesaje' in e.data) cb.current?.(e.data.mesaje) }
    window.addEventListener('push-schimbat', g); navigator.serviceWorker?.addEventListener('message', m)
    return () => { window.removeEventListener('push-schimbat', g); navigator.serviceWorker?.removeEventListener('message', m) }
  }, [])
  useEffect(() => { if (!user || !gata) return; const q = new URLSearchParams(window.location.search); if (q.has('mesaje')) { cb.current?.(q.get('mesaje')); window.history.replaceState(null, '', window.location.pathname) } }, [user, gata])
  return { citit: citit || {}, noi: n }
}
