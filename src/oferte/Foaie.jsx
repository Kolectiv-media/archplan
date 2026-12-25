import React from 'react'
import { eur, nrf, zi } from './calcul.js'
import { BIROU } from './birou.js'
import logo from './assets/logo.jpg?url'
import regular from './assets/Barlow-Regular.ttf?url'
import bold from './assets/Barlow-Bold.ttf?url'
import cond from './assets/BarlowCondensed-Bold.ttf?url'

const CSS = `
@font-face{font-family:SKB;src:url(${regular});font-display:swap}@font-face{font-family:SKB;font-weight:700;src:url(${bold});font-display:swap}@font-face{font-family:SKC;font-weight:700;src:url(${cond});font-display:swap}
.of{background:#fff;color:#1a1a1a;font:15px/1.45 SKB,Arial,sans-serif;padding:clamp(16px,4vw,44px);container-type:inline-size;overflow-wrap:break-word}
.of *{box-sizing:border-box}.of a{color:#a81a1a}.of .sus{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;border-bottom:2px solid #c22;padding-bottom:12px;font-size:13px;color:#555}.of .sus>div:first-child{flex:0 1 240px}.of img{width:100%;max-width:230px;display:block;margin-bottom:6px}
.of h1{font:700 25px/1.15 SKC,Arial,sans-serif;text-transform:uppercase;text-align:center;margin:22px 0 16px;letter-spacing:.03em}
.of dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:0 24px;margin:0 0 20px}.of dl div{display:flex;gap:10px;border-bottom:1px solid #e3e3e3;padding:6px 0}.of dt{color:#555;flex:0 0 42%}.of dd{margin:0;font-weight:700;min-width:0}
.of table{width:100%;border-collapse:collapse}.of th{background:#c22;color:#fff;text-align:left;padding:8px;font-size:13px}.of td{padding:9px 8px;border-bottom:1px solid #e3e3e3;vertical-align:top}.of .n{text-align:right;white-space:nowrap}.of td b{display:block}.of del{color:#666}
.of .tot{display:flex;justify-content:space-between;gap:20px;margin:18px 0 4px auto;max-width:340px;border-top:2px solid #1a1a1a;padding-top:8px;font:700 25px/1.2 SKC,Arial,sans-serif}.of .tot span:last-child{color:#c22;white-space:nowrap}
.of .bon{background:#fff9e4;border-left:3px solid #ddc96a;padding:10px 12px;margin:16px 0}.of .not{font-size:13px;color:#555;white-space:pre-line}
@container (max-width:560px){.of thead{display:none}.of tbody tr{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:10px 0;border-bottom:1px solid #e3e3e3}.of td{border:0;padding:0}.of .cs{grid-column:1}.of .ct{grid-column:2;grid-row:1;font-weight:700}.of .cc{grid-column:1/3;text-align:left;color:#555;font-size:13px}.of .cp{display:none}.of .cc .pe{display:inline}}
.of .pe{display:none}.of .ct{font-weight:700}
@media print{.of{padding:0}.nup{display:none!important}}`

export default function Foaie({ o }) {
  return (
    <article className="of"><style>{CSS}</style>
      <header className="sus"><div><img src={logo} alt={BIROU.nume} width="1000" height="165" style={{ height: 'auto' }} />{BIROU.cod}<br />{BIROU.sediu}</div>
        <div>{BIROU.tel.map(t => <div key={t}><a href={'tel:' + t.replace(/ /g, '')}>{t}</a></div>)}<div><a href={'mailto:' + BIROU.email}>{BIROU.email}</a></div><div><a href={'https://' + BIROU.site}>{BIROU.site}</a></div></div></header>
      <h1>Cotație servicii proiectare</h1>
      <dl>{[['Nr. ofertă', o.nr], ['Data', zi(o.data)], ['Valabilă până la', zi(o.pana)], ['Beneficiar', o.beneficiar], ['Proiect', o.proiect], ['Amplasament', o.amplasament], ['Suprafață desfășurată', o.sup ? nrf(o.sup) + ' m²' : '']].filter(x => x[1]).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      <table><thead><tr><th>Serviciu</th><th className="n">Cantitate</th><th className="n">Preț unitar</th><th className="n">Total</th></tr></thead>
        <tbody>{(o.linii || []).map((l, i) => { const p = l.mod === 'gratuit' && l.pret ? <del>{eur(l.pret)}</del> : eur(l.pret); return <tr key={i}><td className="cs"><b>{l.s}</b>{l.d}</td><td className="n cc">{nrf(l.cant)} {l.um}<span className="pe"> × {p}</span></td><td className="n cp">{p}</td><td className="n ct">{l.mod === 'gratuit' ? 'Gratuit' : eur(l.total)}</td></tr> })}</tbody></table>
      <div className="tot"><span>Total</span><span>{eur(o.total)}</span></div>
      {o.tva && <div className="not" style={{ textAlign: 'right' }}>{o.tva}</div>}
      {o.bonus && <div className="bon"><strong>Bonus:</strong> {o.bonus}</div>}
      {o.nota && <p className="not">{o.nota}</p>}
    </article>)
}
