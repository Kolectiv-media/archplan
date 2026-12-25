import { ref, onValue, update, remove } from 'firebase/database'
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore'
import { rtdb, fsdb } from '../lib/firebase.js'
import { arr, publica } from './calcul.js'

const curat = x => JSON.parse(JSON.stringify(x))
export const ascultaOferte = (uid, cb, err) => onValue(ref(rtdb, `users/${uid}/oferte`), s => cb(Object.entries(s.val() || {}).map(([id, o]) => ({ ...o, id, linii: arr(o.linii) })).sort((a, b) => (b.creat || 0) - (a.creat || 0))), err)
export const ascultaSetari = (uid, cb) => onValue(ref(rtdb, `users/${uid}/oferteSetari`), s => cb(s.val() || {}), () => cb({}))
export const salveazaOferta = (uid, { id, ...o }) => update(ref(rtdb, `users/${uid}/oferte/${id}`), { ...curat(o), modificat: Date.now() })
export const salveazaSetari = (uid, d) => update(ref(rtdb, `users/${uid}/oferteSetari`), curat(d))

// Linkul clientului: cod lung, imposibil de ghicit, scris numai de proprietar
export const codLink = () => 'oferta-' + [...crypto.getRandomValues(new Uint8Array(15))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')
export const publicaLink = (uid, token, o) => setDoc(doc(fsdb, 'sharedProjects', token), curat({ ownerUid: uid, tip: 'oferta', oferta: publica(o), actualizat: Date.now() }))
export const stergeLink = token => deleteDoc(doc(fsdb, 'sharedProjects', token))
export const citesteLink = async token => { const s = await getDoc(doc(fsdb, 'sharedProjects', token)); return s.exists() && s.data().tip === 'oferta' ? s.data().oferta : null }
export const stergeOferta = async (uid, o) => { if (o.token) await stergeLink(o.token); await remove(ref(rtdb, `users/${uid}/oferte/${o.id}`)) }
