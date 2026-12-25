// Mesaje necitite: fiecare utilizator își ține în contul lui ultimul mesaj văzut, pe proiect și canal
import { ref, onValue, set } from 'firebase/database'
import { rtdb } from './firebase.js'

export const CANALE = [['general', 'General'], ['cu', 'CU'], ['avize', 'Avize'], ['pt', 'PT'], ['ac', 'Dosar AC']]
export const ascultaCitit = (uid, cb) => onValue(ref(rtdb, `users/${uid}/citit`), s => cb(s.val() || {}), () => cb({}))
export const marcheazaCitit = (uid, pid, canal, t) => set(ref(rtdb, `users/${uid}/citit/${pid}/${canal}`), t).catch(() => {})
export const necitite = (p, citit, uid, canal) => (canal ? [canal] : CANALE.map(c => c[0])).reduce((n, c) => {
  const t = citit?.[p.id]?.[c] || 0
  return n + Object.values(p.channels?.[c]?.messages || {}).filter(m => m.uid !== uid && (m.createdAt || 0) > t).length
}, 0)
