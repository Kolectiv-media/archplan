import React, { useState } from 'react'
import { useBirou, calculBirou, r2 } from '../lib/birou.js'
import { suma, lei, control, CATEGORII, STARE, TINTA, pct } from '../lib/bani.js'

const azi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const zi = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('.') : ''
export const culoareStare = (T, s) => ({ bine: T.green, sub: T.amber, pierdere: T.red }[s] || T.textMd)

export default function ControlCost({ c, upd, cheltuieli, facturi, scrie, T, laContract }) {
  const [f, setF] = useState(null), [err, setErr] = useState(''), [buget, setBuget] = useState(false), [filtru, setFiltru] = useState('')
  const { setat, birou } = useBirou(), tarif = calculBirou(birou).tarif, formate = birou.print.filter(x => x.n && suma(x.pret))
  const r = control(c, cheltuieli, facturi), cul = culoareStare(T, r.stare)
  const card = { background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 16, marginBottom: 14, minWidth: 0 }
  const inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 11px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44, marginTop: 4 }
  const btn = p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const lab = { display: 'block', fontSize: 13, color: T.textMd, marginBottom: 12, minWidth: 0 }, h3 = { fontSize: 16, margin: 0, flex: 1 }, mic = { fontSize: 13, color: T.textMd }
  const rand = (l, v, x = {}) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '7px 0', borderTop: x.sus ? 0 : `1px solid ${T.border}`, fontSize: 15, fontWeight: x.b ? 700 : 400 }}><span style={{ color: x.b ? T.text : T.textMd }}>{l}</span><span style={{ color: x.c || T.text, whiteSpace: 'nowrap' }}>{v}</span></div>

  const salveaza = async () => {
    let g = f; const ro = n => String(r2(n)).replace('.', ',')
    if (f.tip === 'ore') { if (suma(f.ore) <= 0) return setErr('Completează orele'); const t = f.tarif ?? tarif; if (!t) return setErr('Setează întâi costurile biroului, în Financiar'); g = { ...f, tarif: t, cat: 'timp', suma: ro(suma(f.ore) * t) } }
    else if (f.tip === 'print') { const x = formate.find(y => y.n === f.format), pr = f.pretPrint ?? suma(x?.pret); if (!f.format || !pr) return setErr('Alege formatul'); if (suma(f.buc) <= 0) return setErr('Completează numărul de pagini'); g = { ...f, pretPrint: pr, cat: 'print', suma: ro(suma(f.buc) * pr) } }
    else if (!suma(f.suma) || suma(f.suma) < 0) return setErr('Completează suma')
    const { id, ...d } = g, x = JSON.parse(JSON.stringify({ ...d, id: id || Math.random().toString(36).slice(2) }))
    if (await scrie({ cheltuieli: id ? cheltuieli.map(y => y.id === id ? x : y) : [...cheltuieli, x] })) { setF(null); setErr('') } else setErr('Cheltuiala nu s-a salvat. Încearcă din nou')
  }
  const formular = f && <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, margin: '12px 0' }}>
    {!f.id && <div role="group" aria-label="Tip" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginBottom: 12 }}>{[['', 'Plată'], ['ore', 'Ore'], ['print', 'Print']].map(([k, l]) => <button key={k} aria-pressed={(f.tip || '') === k} onClick={() => { setErr(''); setF({ ...f, tip: k, tarif: undefined, pretPrint: undefined }) }} style={{ ...btn(), padding: '6px 4px', ...((f.tip || '') === k ? { border: `1px solid ${T.accent}`, color: T.accent, background: T.accentBg } : {}) }}>{l}</button>)}</div>}
    {f.tip === 'ore' && <><label style={lab}>Ore lucrate<input autoFocus inputMode="decimal" value={f.ore || ''} onChange={e => { setF({ ...f, ore: e.target.value }); setErr('') }} style={inp} /></label>
      <p style={{ ...mic, margin: '0 0 12px' }}>{(f.tarif ?? tarif) ? <>{lei(f.tarif ?? tarif)} pe oră, cu salariu, chirie și energie. Cost: <b style={{ color: T.text }}>{lei(r2(suma(f.ore) * (f.tarif ?? tarif)))}</b></> : 'Setează întâi costurile biroului: Financiar, apoi „Costurile biroului”.'}</p></>}
    {f.tip === 'print' && (formate.length || f.pretPrint ? <><label style={lab}>Format<select value={f.format || ''} onChange={e => { setF({ ...f, format: e.target.value, pretPrint: undefined }); setErr('') }} style={inp}><option value="">Alege</option>{[...new Set([...formate.map(x => x.n), ...(f.format ? [f.format] : [])])].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
      <label style={lab}>Număr de pagini<input inputMode="numeric" value={f.buc || ''} onChange={e => { setF({ ...f, buc: e.target.value }); setErr('') }} style={inp} /></label>
      <p style={{ ...mic, margin: '0 0 12px' }}>Cost: <b style={{ color: T.text }}>{lei(r2(suma(f.buc) * (f.pretPrint ?? suma(formate.find(x => x.n === f.format)?.pret))))}</b></p></> : <p style={{ ...mic, margin: '0 0 12px' }}>Completează întâi costul pe pagină: Financiar, apoi „Costurile biroului”.</p>)}
    {!f.tip && <>    <label style={lab}>Sumă (RON)<input autoFocus inputMode="decimal" value={f.suma} onChange={e => { setF({ ...f, suma: e.target.value }); setErr('') }} style={inp} /></label>
    <label style={lab}>Categorie<select value={f.cat} onChange={e => setF({ ...f, cat: e.target.value })} style={inp}>{Object.entries(CATEGORII).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label></>}
    <label style={lab}>{f.tip ? 'Pentru ce (opțional)' : 'Pentru ce / cui'}<input value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} style={inp} /></label>
    <label style={lab}>Data<input type="date" value={f.data} onChange={e => setF({ ...f, data: e.target.value })} style={inp} /></label>
    {!f.tip && <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 15 }}><input type="checkbox" checked={f.platit !== false} onChange={e => setF({ ...f, platit: e.target.checked })} style={{ width: 20, height: 20 }} />Plătită deja</label>}
    <div role="alert" style={{ color: T.red, fontSize: 13, marginBottom: err ? 10 : 0 }}>{err}</div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={salveaza} style={btn(true)}>Salvează cheltuiala</button><button onClick={() => { setF(null); setErr('') }} style={btn()}>Anulează</button>
      {f.id && <button onClick={async () => { if (window.confirm('Ștergi cheltuiala?') && await scrie({ cheltuieli: cheltuieli.filter(y => y.id !== f.id) })) setF(null) }} style={{ ...btn(), color: T.red }}>Șterge</button>}</div></div>

  const v = cheltuieli.filter(x => !filtru || x.cat === filtru).sort((a, b) => (b.data || '').localeCompare(a.data || ''))
  const lat = n => `${Math.max(0, Math.min(100, r.valoare ? n / r.valoare * 100 : 0))}%`
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '0 14px', alignItems: 'start' }}>
      <div style={{ minWidth: 0 }}>
        <section style={card}>
          {r.marja === null ? <><h3 style={h3}>Profitabilitate</h3><p style={{ fontSize: 14, color: T.textMd }}>Completează valoarea contractului, ca să pot compara cheltuielile cu ea.</p><button style={btn(true)} onClick={laContract}>Completează contractul</button></> : <>
            <div style={mic}>Profit estimat la final</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px 12px', flexWrap: 'wrap', margin: '2px 0 12px' }}><span data-marja="" style={{ fontSize: 34, fontWeight: 800, color: cul }}>{pct(r.marja)}</span><span style={{ fontSize: 17, fontWeight: 700 }}>{lei(r.profit)}</span><span style={{ fontSize: 14, fontWeight: 600, color: cul }}>{r.areDate ? STARE[r.stare] : 'Nicio cheltuială sau buget încă'}</span></div>
            <div role="img" aria-label={`Din contract: cheltuit ${lei(r.cheltuit)}, rezervat în buget ${lei(r.final - r.cheltuit)}, profit ${lei(r.profit)}`} style={{ display: 'flex', height: 14, borderRadius: 4, overflow: 'hidden', background: r.profit > 0 ? T.green : T.border }}><div style={{ width: lat(r.cheltuit), background: T.red }} /><div style={{ width: lat(r.final - r.cheltuit), background: T.amber }} /></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', ...mic, margin: '8px 0 12px' }}>{[[T.red, 'Cheltuit'], [T.amber, 'Rezervat în buget'], [T.green, 'Profit']].map(([k, l]) => <span key={l}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: k, marginRight: 5 }} />{l}</span>)}</div></>}
          {rand('Valoarea contractului', r.valoare ? lei(r.valoare) : 'necompletată', { sus: r.marja === null })}
          {rand('Cheltuit până acum', lei(r.cheltuit))}
          {rand('Cost estimat la final', lei(r.final))}
          {r.marja !== null && rand('Profit estimat', lei(r.profit), { b: 1, c: cul })}
          <label style={{ ...lab, margin: '12px 0 0' }}>Profitul dorit (% din contract)<input inputMode="decimal" value={c.marjaTinta ?? ''} placeholder={String(TINTA)} onChange={e => upd('marjaTinta', e.target.value)} style={inp} /></label>
        </section>
        <section style={card}><h3 style={{ ...h3, marginBottom: 8 }}>Bani în cont</h3>
          {rand('Încasat de la client', lei(r.incasat), { sus: 1 })}{rand('Plătit', lei(r.platit))}{r.dePlatit > 0 && rand('Rămas de plătit', lei(r.dePlatit), { c: T.amber })}{rand('Diferență', lei(r.numerar), { b: 1, c: r.numerar < 0 ? T.red : T.green })}
          {r.internTotal > 0 && <p style={{ ...mic, margin: '8px 0 0' }}>Orele și printurile ({lei(r.internTotal)}) intră în profit, dar nu aici, pentru că le plătește biroul.</p>}
          {r.numerar < 0 && <p style={{ ...mic, margin: '8px 0 0' }}>Ai plătit mai mult decât ai încasat până acum.</p>}</section>
      </div>
      <div style={{ minWidth: 0 }}>
        <section style={card}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><h3 style={h3}>Buget pe categorii</h3><button aria-expanded={buget} onClick={() => setBuget(!buget)} style={btn()}>{buget ? 'Gata' : 'Editează'}</button></div>
          {!r.areBuget && !buget && <p style={{ ...mic, margin: '8px 0' }}>Scrie cât estimezi că vei cheltui. Fără buget, profitul scade abia după ce apar cheltuielile.</p>}
          {r.cat.filter(x => buget || x.buget || x.chelt).map(x => buget
            ? <label key={x.k} style={{ ...lab, margin: '10px 0 0' }}>{CATEGORII[x.k]} (RON)<input inputMode="decimal" value={c.buget?.[x.k] || ''} onChange={e => upd('buget', { ...(c.buget || {}), [x.k]: e.target.value })} style={inp} /></label>
            : <div key={x.k} style={{ padding: '10px 0', borderTop: `1px solid ${T.border}`, marginTop: 4 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14, flexWrap: 'wrap' }}><span>{CATEGORII[x.k]}</span><b>{lei(x.chelt)}{x.buget > 0 && <span style={{ fontWeight: 400, color: T.textMd }}> din {lei(x.buget)}</span>}</b></div>
              {x.buget > 0 && <div style={{ height: 6, borderRadius: 3, background: T.border, marginTop: 6, overflow: 'hidden' }}><div style={{ height: '100%', width: `${Math.min(100, x.chelt / x.buget * 100)}%`, background: x.depasit ? T.red : T.accent }} /></div>}
              {x.depasit > 0 && <div style={{ fontSize: 13, color: T.red, marginTop: 4 }}>Depășit cu {lei(x.depasit)}</div>}</div>)}
        </section>
        <section style={card}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><h3 style={h3}>Cheltuieli</h3>{!f && <button onClick={() => setF({ suma: '', cat: 'colab', desc: '', data: azi(), platit: true })} style={btn(true)}>Adaugă cheltuială</button>}</div>
          {f && !f.id && formular}
          {cheltuieli.length > 5 && <label style={{ ...lab, marginTop: 12 }}>Arată<select value={filtru} onChange={e => setFiltru(e.target.value)} style={inp}><option value="">Toate categoriile</option>{Object.entries(CATEGORII).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>}
          {!setat && !f && <p style={{ ...mic, margin: '10px 0 0' }}>Ca să calculezi și orele tale, chiria și energia, completează în Financiar „Costurile biroului”.</p>}
          {!cheltuieli.length && !f && <p style={{ fontSize: 14, color: T.textMd }}>Nicio cheltuială adăugată.</p>}
          {v.map(x => f?.id === x.id ? <div key={x.id}>{formular}</div> : <button key={x.id} onClick={() => { setF({ desc: '', data: '', ...x, suma: String(x.suma) }); setErr('') }} style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 0, borderTop: `1px solid ${T.border}`, padding: '11px 0', marginTop: 8, color: T.text, fontFamily: 'inherit', cursor: 'pointer' }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 15, fontWeight: 600 }}><span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{x.desc || (x.tip === 'ore' ? 'Ore lucrate' : x.tip === 'print' ? 'Printuri' : CATEGORII[x.cat]) || 'Cheltuială'}</span><span style={{ whiteSpace: 'nowrap' }}>{lei(suma(x.suma))}</span></span>
            <span style={{ ...mic, display: 'block', marginTop: 2 }}>{[zi(x.data), x.tip === 'ore' ? `${x.ore} ore × ${lei(x.tarif)}` : x.tip === 'print' ? `${x.buc} × ${x.format}` : CATEGORII[x.cat]].filter(Boolean).join(', ')}{x.platit === false && <b style={{ color: T.amber }}>, de plătit</b>}</span></button>)}
        </section>
        <p style={{ ...mic, margin: '0 0 14px' }}>Scrie contractul și cheltuielile la fel: ambele fără TVA sau ambele cu TVA. Impozitele biroului nu sunt incluse.</p>
      </div>
    </div>)
}
