// CNP-ul și actul de identitate stau doar în memoria aplicației deschise: nu intră în proiect, în bază sau în stocarea browserului
const ACTE = new Map()
export const actGol = () => ({ cnp: '', serie: '', nr: '', elib: '', data: '' })
export const citesteAct = pid => ACTE.get(pid) || actGol()
export const tineAct = (pid, a) => { Object.values(a).some(x => String(x).trim()) ? ACTE.set(pid, a) : ACTE.delete(pid) }

export const CAMPURI_ACT = [
  { id: 'cnp', l: 'CNP', num: 1 }, { id: 'serie', l: 'Seria actului de identitate' }, { id: 'nr', l: 'Numărul actului de identitate', num: 1 },
  { id: 'elib', l: 'Eliberat de' }, { id: 'data', l: 'Eliberat la data', tip: 'date' }]

export function cnpGresit(c) {
  const s = String(c || '').replace(/\s/g, ''); if (!s) return ''
  if (!/^\d+$/.test(s)) return 'CNP-ul are numai cifre'
  if (s.length !== 13) return `CNP-ul are 13 cifre, ai scris ${s.length}`
  const r = [...'279146358279'].reduce((t, k, i) => t + k * s[i], 0) % 11
  return (r === 10 ? 1 : r) === +s[12] ? '' : 'CNP-ul nu se verifică. Probabil o cifră e greșită'
}
