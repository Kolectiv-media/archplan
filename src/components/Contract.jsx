import React, { useState, useEffect, useRef } from 'react'
import { situatie, suma, lei } from '../lib/bani.js'

export const STARI = { emisa: 'Emisă', incasata: 'Încasată', restanta: 'Restantă' }
const GOL = { nr: '', data: '', suma: '', status: 'emisa' }
const zi = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('.') : d

export default function Contract({ project, onSave, T }) {
  const [c, setC] = useState(project.contract || {})
  const [stare, setStare] = useState('')
  const [nou, setNou] = useState(null), [err, setErr] = useState('')
  const facturi = Array.isArray(project.facturi) ? project.facturi : Object.values(project.facturi || {})
  const timer = useRef(null), ultim = useRef(c), save = useRef(onSave); save.current = onSave

  const scrie = d => { setStare('Se salvează…'); return Promise.resolve(save.current(d)).then(() => { setStare('Salvat'); return true }, () => { setStare('Nu s-a salvat. Verifică conexiunea'); return false }) }
  const trimite = () => { clearTimeout(timer.current); timer.current = null; return scrie({ contract: ultim.current }) }
  const upd = (k, v) => { ultim.current = { ...ultim.current, [k]: v }; setC(ultim.current); setStare('Se salvează…'); clearTimeout(timer.current); timer.current = setTimeout(trimite, 800) }
  useEffect(() => { const g = () => { if (timer.current) trimite() }; window.addEventListener('pagehide', g); return () => { window.removeEventListener('pagehide', g); g() } }, [])
  useEffect(() => { if (!timer.current) { ultim.current = project.contract || {}; setC(ultim.current) } }, [project.contract])

  const adauga = async () => {
    if (!nou.nr.trim() || !suma(nou.suma)) return setErr('Completează numărul și suma facturii')
    if (await scrie({ facturi: [...facturi, { ...nou, id: Math.random().toString(36).slice(2) }] })) { setNou(null); setErr('') }
  }
  const card = { background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 16, minWidth: 0 }
  const inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 11px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44, marginTop: 4 }
  const btn = plin => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${plin ? T.accent : T.border}`, background: plin ? T.accent : 'transparent', color: plin ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const lab = { display: 'block', fontSize: 13, color: T.textMd, marginBottom: 12 }
  const cul = { emisa: T.amber, incasata: T.green, restanta: T.red }, s = situatie(facturi)

  return (
    <div style={{ padding: 16, color: T.text }}>
      <div role="status" style={{ fontSize: 13, color: T.textMd, minHeight: 20 }}>{stare}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: 14, alignItems: 'start' }}>
        <section style={card}><h3 style={{ fontSize: 16, margin: '0 0 14px' }}>Date contract</h3>
          {[['Număr contract', 'nr'], ['Data contractului', 'dataContract'], ['Valoare totală (RON)', 'valoare'], ['Termen de plată', 'termenPlata']].map(([l, k]) =>
            <label key={k} style={lab}>{l}<input inputMode={k === 'valoare' ? 'decimal' : undefined} value={c[k] || ''} onChange={e => upd(k, e.target.value)} style={inp} /></label>)}
          <label style={lab}>Observații<textarea rows={3} value={c.obs || ''} onChange={e => upd('obs', e.target.value)} style={{ ...inp, resize: 'vertical' }} /></label>
        </section>
        <section style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}><h3 style={{ fontSize: 16, margin: 0, flex: 1 }}>Facturi</h3>{!nou && <button onClick={() => setNou(GOL)} style={btn()}>Adaugă factură</button>}</div>
          {facturi.length > 0 && <div style={{ fontSize: 14, color: T.textMd, marginBottom: 10 }}>Facturat {lei(s.total)}, încasat <span style={{ color: T.green }}>{lei(s.incasat)}</span>{suma(c.valoare) > 0 && `, din contract de ${lei(suma(c.valoare))}`}</div>}
          {nou && <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, marginBottom: 12 }}>
            {[['Număr factură', 'nr'], ['Data', 'data', 'date'], ['Sumă (RON)', 'suma']].map(([l, k, t]) => <label key={k} style={lab}>{l}<input type={t || 'text'} inputMode={k === 'suma' ? 'decimal' : undefined} value={nou[k]} onChange={e => { setNou({ ...nou, [k]: e.target.value }); setErr('') }} style={inp} /></label>)}
            <label style={lab}>Stare<select value={nou.status} onChange={e => setNou({ ...nou, status: e.target.value })} style={inp}>{Object.entries(STARI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <div role="alert" style={{ color: T.red, fontSize: 13, marginBottom: err ? 10 : 0 }}>{err}</div>
            <div style={{ display: 'flex', gap: 8 }}><button onClick={adauga} style={btn(true)}>Salvează factura</button><button onClick={() => { setNou(null); setErr('') }} style={btn()}>Anulează</button></div>
          </div>}
          {!facturi.length && !nou && <div style={{ fontSize: 14, color: T.textMd, padding: '12px 0' }}>Nicio factură adăugată.</div>}
          {facturi.map(f => <div key={f.id} style={{ padding: '10px 0', borderTop: `1px solid ${T.border}` }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', fontSize: 15 }}><b style={{ overflowWrap: 'anywhere' }}>Factura {f.nr}</b><b>{lei(suma(f.suma))}</b></div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}><span style={{ flex: 1, fontSize: 13, color: T.textMd }}>{zi(f.data)}</span>
              <select aria-label={`Starea facturii ${f.nr}`} value={f.status} onChange={e => scrie({ facturi: facturi.map(x => x.id === f.id ? { ...x, status: e.target.value } : x) })} style={{ ...inp, width: 'auto', marginTop: 0, color: cul[f.status] || T.text }}>{Object.entries(STARI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              <button onClick={() => window.confirm(`Ștergi factura ${f.nr}?`) && scrie({ facturi: facturi.filter(x => x.id !== f.id) })} style={btn()}>Șterge</button></div>
          </div>)}
        </section>
      </div>
    </div>)
}

export function Financiar({ projects, T, onSelect }) {
  const r = projects.map(p => ({ p, n: Object.keys(p.facturi || {}).length, v: suma(p.contract?.valoare), ...situatie(Object.values(p.facturi || {})) }))
  const t = r.reduce((a, x) => ({ total: a.total + x.total, incasat: a.incasat + x.incasat, restant: a.restant + x.restant }), { total: 0, incasat: 0, restant: 0 })
  return (
    <div style={{ color: T.text }}>
      <h2 style={{ fontSize: 17, margin: '0 0 12px' }}>Situație financiară</h2>
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 8, margin: '0 0 16px' }}>
        {[['Facturat', t.total, T.text], ['Încasat', t.incasat, T.green], ['De încasat', t.total - t.incasat, T.amber], ['Din care restant', t.restant, T.red]].map(([l, v, c]) => <div key={l} style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 12 }}><dt style={{ fontSize: 13, color: T.textMd }}>{l}</dt><dd style={{ margin: '4px 0 0', fontSize: 17, fontWeight: 700, color: v ? c : T.text }}>{lei(v)}</dd></div>)}
      </dl>
      {r.map(({ p, n, v, total, incasat }) => <button key={p.id} onClick={() => onSelect(p)} style={{ display: 'block', width: '100%', textAlign: 'left', background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, marginBottom: 8, color: T.text, cursor: 'pointer', fontFamily: 'inherit' }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</div>
        <div style={{ fontSize: 14, color: T.textMd, marginTop: 4 }}>{n ? `Facturat ${lei(total)}, încasat ${lei(incasat)}` : 'Nicio factură'}{v > 0 && `. Contract: ${lei(v)}`}</div>
      </button>)}
      {!r.length && <div style={{ fontSize: 14, color: T.textMd }}>Niciun proiect.</div>}
    </div>)
}
