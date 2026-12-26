// Confirmările, notițele și actele adăugate stau în contul titularului
import { useState, useEffect } from 'react'
import { ref, onValue, update, push } from 'firebase/database'
import { rtdb, auth } from '../lib/firebase.js'

export function useLegislatie() {
  const uid = auth.currentUser?.uid, [L, setL] = useState(null)
  useEffect(() => uid ? onValue(ref(rtdb, `users/${uid}/legislatie`), s => setL(s.val() || {}), () => setL({})) : undefined, [uid])
  const scrie = d => update(ref(rtdb, `users/${uid}/legislatie`), d)
  return { L: L || {}, gata: L !== null, scrie, cheie: () => push(ref(rtdb, `users/${uid}/legislatie/acte`)).key }
}
