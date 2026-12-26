// Forma datelor pentru indicatorii urbanistici. Fără importuri: o folosește și campuri.js
export const STARI = ['Propusă', 'Existentă, se păstrează', 'Existentă, se desființează']
export const cladGoala = (n = '') => ({ n, s: STARI[0], ac: '', acd: '', rh: '', h: '' })
export const indGol = () => ({ c: [cladGoala('Construcția 1')], ced: '', baza: false, st: false, verde: '', parc: '' })
export const citesteInd = d => ({ ...indGol(), ...(d || {}), c: d?.c ? Object.values(d.c).map(x => ({ ...cladGoala(), ...x })) : indGol().c })
