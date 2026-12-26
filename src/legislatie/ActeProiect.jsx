// Actele citate în memoriul unui proiect: bifezi, iar rândul apare în memoriu
import React, { useState } from 'react'
import { stare, toate, propuneri, inText, pune, scoate, OK, INLOC } from './acte.js'

export default function ActeProiect({ P, schimba, stareSalvare, L, T, btn, mic, text, fel, ctx, camp, vezi }) {
  const [rest, setRest] = useState(false), A = toate(L), { P: pr, C, R } = propuneri(fel, ctx, L), t = text, on = inText(t, A).map(a => a.id)
  const scrie = f => schimba(n => { n.v[camp] = f(t); if (fel === 'arh') n.v.acte_ok = false })
  const lipsesc = pr.filter(a => !on.includes(a.id)), iesite = A.filter(a => on.includes(a.id) && stare(a, L).s === INLOC), proprii = String(t || '').split('\n').filter(r => r.trim() && !inText(r, A).length)
  const H = ({ c, m }) => <h4 style={{ fontSize: 17, margin: `${m ?? 24}px 0 4px` }}>{c}</h4>
  const rand = (a, de) => { const s = stare(a, L), x = on.includes(a.id); return <label key={a.id} style={{ display: 'flex', gap: 12, padding: '13px 0', borderBottom: `1px solid ${T.border}`, cursor: 'pointer' }}>
    <input type="checkbox" aria-label={a.n} checked={x} onChange={() => scrie(z => x ? scoate(z, a, A) : pune(z, a, A))} style={{ width: 22, height: 22, margin: 0, flex: 'none' }} />
    <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}><span style={{ fontSize: 15, fontWeight: 700 }}>{a.n}</span><span style={{ ...mic, fontSize: 14, lineHeight: 1.4 }}>{de || a.d}</span>{s.s !== OK && <span style={{ fontSize: 14, fontWeight: 600, color: T[s.f] }}>{s.s}</span>}</span></label> }
  return <div style={{ padding: 16, maxWidth: 900, color: T.text }}>
    <div style={{ fontSize: 20, fontWeight: 700 }}>Legislație</div><div role="status" style={mic}>{stareSalvare}</div>
    <p style={{ fontSize: 15, lineHeight: 1.5, margin: '10px 0 14px' }}>{fel === 'urb' ? 'Ce bifezi apare la „Baza legală” din memoriul de urbanism.' : 'Ce bifezi apare la „Acte normative” din memoriul de arhitectură.'}</p>
    {(ctx.vechi || ctx.focVechi) && <p role="status" style={{ fontSize: 14, color: T.amber, margin: '0 0 14px' }}>{ctx.vechi ? 'Procedura este începută înainte de 25.08.2026. Legea nr. 350/2001 și normele ei le scrii direct în memoriu, la „Baza legală”.' : 'Proiectul folosește normativul de incendiu din 1999. Scrie-l direct în memoriu, la „Acte normative”.'}</p>}
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{lipsesc.length > 0 && <button onClick={() => scrie(z => lipsesc.reduce((q, a) => pune(q, a, A), z))} style={btn(true)}>{lipsesc.length === 1 ? 'Bifează actul propus' : `Bifează cele ${lipsesc.length} propuse`}</button>}<button onClick={vezi} style={btn(!lipsesc.length)}>Vezi memoriul</button></div>
    {iesite.length > 0 && <><H c="De scos din memoriu" />{iesite.map(a => rand(a))}</>}
    <H c="Propuse" />{pr.map(a => rand(a))}
    {C.length > 0 && <><H c="În funcție de proiect" /><p style={{ ...mic, fontSize: 14, margin: 0 }}>Bifează doar ce ți se potrivește.</p>{C.map(a => rand(a, `${a.d}. ${a.cond[fel]}.`))}</>}
    {R.length > 0 && <><button onClick={() => setRest(!rest)} aria-expanded={rest} style={{ ...btn(), marginTop: 20 }}>{rest ? 'Ascunde celelalte acte' : `Arată și celelalte acte (${R.length})`}</button>{rest && R.map(a => rand(a))}</>}
    {proprii.length > 0 && <><H c="Scrise de tine în memoriu" />{proprii.map((r, i) => <p key={i} style={{ fontSize: 14, margin: '8px 0', overflowWrap: 'anywhere' }}>{r}</p>)}</>}
  </div>
}
