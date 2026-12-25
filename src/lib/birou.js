// Costurile fixe ale biroului și tarifele de print. Sumele stau în contul titularului, nu în cod.
import { useState, useEffect } from 'react'
import { ref, onValue, set } from 'firebase/database'
import { rtdb, auth } from './firebase.js'
import { suma } from './bani.js'

export const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
export const lista = x => !x ? [] : Array.isArray(x) ? x : Object.values(x)
// Consumuri orientative (W); se pot modifica
export const APARATE = [['PC', 150], ['Mac mini', 20], ['3 monitoare', 90], ['Iluminat', 40], ['Telefon', 5]].map(([n, w]) => ({ n, w: String(w) }))
export const PRINT = ['A4 alb-negru', 'A4 color', 'A3 alb-negru', 'A3 color', 'A2', 'A1', 'A0'].map(n => ({ n, pret: '' }))
export const GOL = { salariu: '', chirie: '', energieInclusa: false, aparate: APARATE, oreZi: '8', zile: '21', kwh: '1,80', alte: [], ore: '120', print: PRINT }
export const complet = b => ({ ...GOL, ...(b || {}), aparate: b ? lista(b.aparate) : APARATE, alte: lista(b?.alte), print: b?.print ? lista(b.print) : PRINT })

export const calculBirou = b => {
  const kwhLuna = r2(lista(b.aparate).reduce((t, a) => t + suma(a.w), 0) / 1000 * suma(b.oreZi) * suma(b.zile)), energie = r2(kwhLuna * suma(b.kwh))
  const alte = r2(lista(b.alte).reduce((t, a) => t + suma(a.v), 0)), total = r2(suma(b.salariu) + suma(b.chirie) + (b.energieInclusa ? 0 : energie) + alte), ore = suma(b.ore)
  return { kwhLuna, energie, alte, total, ore, tarif: ore > 0 ? r2(total / ore) : 0 }
}
export function useBirou() {
  const [b, setB] = useState(undefined), uid = auth.currentUser?.uid
  useEffect(() => uid ? onValue(ref(rtdb, `users/${uid}/costuriBirou`), s => setB(s.val()), () => setB(null)) : undefined, [uid])
  return { incarcat: b !== undefined, setat: !!b, birou: complet(b), salveaza: d => set(ref(rtdb, `users/${uid}/costuriBirou`), JSON.parse(JSON.stringify(d))) }
}
