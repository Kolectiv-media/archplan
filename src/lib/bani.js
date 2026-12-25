// „1.500,50”, „1500.50” și „1 500” se citesc la fel ca pe factură
export const suma = v => {
  let s = String(v ?? '').replace(/[^\d.,-]/g, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  return parseFloat(s) || 0
}
export const lei = n => n.toLocaleString('ro-RO', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' RON'
export const situatie = facturi => (facturi || []).reduce((t, f) => {
  const s = suma(f.suma); t.total += s
  if (f.status === 'incasata') t.incasat += s; else if (f.status === 'restanta') t.restant += s
  return t
}, { total: 0, incasat: 0, restant: 0 })
