// Instrumentul „Indicatori urbanistici”: în vigoare → propus → tabel Excel
import React, { useState } from 'react'
import { num } from './compune.js'
import { areRlu } from './campuri.js'
import { STARI, cladGoala, indicatori, incadrare, bilant, preiaDinText, excel } from './indicatori.js'

const VIG = [['utr', 'Zona / subzona / UTR'], ['doc_urb', 'Documentația de urbanism în vigoare'], ['s_teren', 'Suprafața terenului (mp)', 1], ['pot_max', 'POT maxim (%)', 1], ['cut_max', 'CUT maxim', 1], ['limite_cond', 'POT sau CUT depind de o condiție?'], ['regim_max', 'Regim de înălțime maxim'], ['h_max', 'Înălțime maximă (m)', 1], ['verde_min', 'Spațiu verde minim (%)', 1], ['parc_min', 'Locuri de parcare cerute', 1], ['ret_al', 'Retragere minimă la stradă (m)', 1], ['ret_lat', 'Retragere minimă laterală (m)', 1], ['ret_sp', 'Retragere minimă posterioară (m)', 1]]
const UTIL = [['adm', 'Utilizări admise'], ['cond', 'Utilizări admise cu condiționări'], ['int', 'Utilizări interzise']]
const NUME = { ...Object.fromEntries(VIG.map(x => [x[0], x[1]])), u_adm: 'Utilizări admise', u_cond: 'Utilizări admise cu condiționări', u_int: 'Utilizări interzise' }

export default function Indicatori({ P, schimba, stare, inapoi, T, inp, btn, card, mic }) {
  const [mod, setMod] = useState('vig'), [text, setText] = useState(''), [gasit, setGasit] = useState(null), [msg, setMsg] = useState('')
  const v = P.v, ind = P.ind
  // suprafața scrisă în altă parte a proiectului se folosește aici doar după confirmare
  const veche = String(v.s_teren ?? '').trim() && !ind.st ? v.s_teren : '', Q = veche ? { ...P, v: { ...v, s_teren: '' } } : P, I = indicatori(Q)
  const pune = (k, x) => schimba(n => { n.v[k] = x })
  // utilizările noi se scriu în regulament, dar nu îl adaugă singure în memoriul PUD
  const puneR = (k, x) => schimba(n => { if (n.v.p_rlu === undefined) n.v.p_rlu = areRlu(n.v); n.v[k] = x })
  const rand = (id, l, el) => <div key={id} style={{ marginBottom: 14 }}><label htmlFor={id} style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 5 }}>{l}</label>{el}</div>
  const camp = (k, l, nr) => rand('i-' + k, l, <input id={'i-' + k} inputMode={nr ? 'decimal' : undefined} value={v[k] ?? ''} onChange={e => pune(k, e.target.value)} style={inp} />)
  const zona = (k, l, set) => rand('i-' + k, l + ' (câte una pe rând)', <textarea id={'i-' + k} rows={Math.min(10, Math.max(2, String(v[k] || '').split('\n').length))} value={v[k] ?? ''} onChange={e => set(k, e.target.value)} style={{ ...inp, resize: 'vertical' }} />)
  const sub = t => <h4 style={{ fontSize: 15, margin: '22px 0 12px', paddingBottom: 6, borderBottom: `1px solid ${T.border}` }}>{t}</h4>
  const grila = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', columnGap: 12 }
  const nf = x => isFinite(x) ? x.toLocaleString('ro-RO', { maximumFractionDigits: 2 }) : '–'

  const Bl = bilant(Q), tot = k => Bl.reduce((t, b) => t + (num(b[k]) || 0), 0), gresit = k => isFinite(I.S) && Bl.some(b => !b.con && num(b[k]) > 0) && Math.abs(tot(k) - I.S) > 1
  const treci = () => {
    const nou = { p_pot: I.R[0].rez, p_cut: I.R[1].rez, p_h: I.R[4].rez }, sch = Object.entries(nou).filter(([k, x]) => isFinite(x) && String(v[k] || '').trim() && Math.abs(num(v[k]) - x) > 0.005)
    if (sch.length && !window.confirm('Noua reglementare are deja alte valori pentru POT, CUT sau înălțime. Le înlocuiești cu cele rezultate din proiect?')) return
    schimba(n => { for (const k in nou) if (isFinite(nou[k])) n.v[k] = String(Math.ceil(nou[k] * 100 - 1e-6) / 100).replace('.', ',')
      const b = n.bil.find(x => /^construc/i.test(x.n)); if (b) { b.ex = String(+I.acE.toFixed(2)).replace('.', ','); if (isFinite(I.ac)) b.pr = String(+I.ac.toFixed(2)).replace('.', ',') }
      Bl.forEach(x => { const q = n.bil.find(y => y.n === x.n); if (!x.con && !q.pr && x.pr) q.pr = String(x.pr) }) })
    setMsg('Valorile au fost trecute în noua reglementare și în bilanț')
  }
  const descarca = async () => {
    setMsg('Pregătesc fișierul…')
    try {
      const b = await excel(Q), a = document.createElement('a'); a.href = URL.createObjectURL(b)
      a.download = [v.nr, 'Indicatori urbanistici'].filter(Boolean).join(' - ').replace(/[^\w .-]/g, ' ') + '.xlsx'
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); setMsg('Fișier descărcat')
    } catch (e) { console.error('xlsx:', e); setMsg('Fișierul nu a putut fi creat. Încearcă din nou') }
  }
  const cul = s => s === 'Se încadrează' ? T.green : T.red

  return (
    <div style={{ padding: 16, maxWidth: 900, color: T.text }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <button onClick={inapoi} style={btn()}>Toate memoriile</button>
        <div style={{ flex: '1 1 200px' }}><div style={{ fontSize: 17, fontWeight: 700 }}>Indicatori urbanistici</div><div role="status" style={mic}>{stare}</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginBottom: 16 }}>
        {[['vig', 'În vigoare'], ['nou', 'Propus'], ['tab', 'Tabel']].map(([k, l]) => <button key={k} aria-pressed={mod === k} onClick={() => { setMod(k); setMsg('') }} style={{ ...btn(mod === k), padding: '8px 4px' }}>{l}</button>)}
      </div>

      {mod === 'vig' && <>
        <div style={{ ...card, marginBottom: 18 }}>
          <label htmlFor="i-text" style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 5 }}>Preia din certificat sau din regulament</label>
          <textarea id="i-text" rows={3} value={text} onChange={e => { setText(e.target.value); setGasit(null) }} placeholder="Lipește aici textul regimului tehnic" style={{ ...inp, resize: 'vertical' }} />
          <button disabled={!text.trim()} onClick={() => setGasit(preiaDinText(text))} style={{ ...btn(true), marginTop: 8, opacity: text.trim() ? 1 : .5 }}>Caută indicatorii</button>
          {gasit && <div style={{ marginTop: 12, fontSize: 14 }}>
            {Object.keys(gasit.g).length === 0 && !gasit.multe.length && <div>Nu am găsit indicatori în text. Scrie-i mai jos.</div>}
            {Object.entries(gasit.g).map(([k, x]) => <div key={k} style={{ padding: '6px 0', borderBottom: `1px solid ${T.border}`, whiteSpace: 'pre-line' }}><b>{NUME[k]}:</b> {/^u_/.test(k) ? '\n' : ''}{x}{String(v[k] || '').trim() && String(v[k]) !== x && <span style={{ color: T.amber }}> (înlocuiește ce ai scris)</span>}</div>)}
            {gasit.multe.map(x => <div key={x} style={{ padding: '6px 0', color: T.amber }}>Mai multe valori, alege tu. {x}</div>)}
            {Object.keys(gasit.g).length > 0 && <><p style={{ ...mic, margin: '8px 0' }}>Compară cu documentul înainte să le folosești.</p><button onClick={() => { schimba(n => { Object.assign(n.v, gasit.g) }); setGasit(null); setText('') }} style={btn(true)}>Completează cu aceste valori</button></>}
          </div>}
        </div>
        <div style={grila}>{VIG.map(x => x[0] !== 's_teren' ? camp(...x) : rand('i-s_teren', x[1], <>
          <input id="i-s_teren" inputMode="decimal" value={veche ? '' : v.s_teren ?? ''} onChange={e => schimba(n => { n.v.s_teren = e.target.value; n.ind.st = !!e.target.value.trim() })} style={inp} />
          {veche && <div role="status" style={{ marginTop: 6 }}><div style={{ fontSize: 13, color: T.amber, marginBottom: 6 }}>În datele proiectului este scris {veche} mp. E corect?</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => schimba(n => { n.ind.st = true })} style={btn()}>Folosește</button>
              <button onClick={() => window.confirm(`Ștergi ${veche} mp din proiect? Dispare și din cererile și memoriile lui.`) && schimba(n => { n.v.s_teren = '' })} style={btn()}>Șterge din proiect</button></div></div>}</>))}</div>
        {sub('Ce este admis acum')}{UTIL.map(([k, l]) => zona('u_' + k, l, pune))}
        <button onClick={() => { setMod('nou'); window.scrollTo?.(0, 0) }} style={btn(true)}>Continuă: Propus</button></>}

      {mod === 'nou' && <>
        <h4 style={{ fontSize: 15, margin: '0 0 10px' }}>Construcții</h4>
        {ind.c.map((c, j) => { const set = (k, x) => schimba(n => { n.ind.c[j][k] = x }), m = (k, l, nr) => <label style={{ ...mic, display: 'block' }}>{l}<input id={`c${j}${k}`} inputMode={nr ? 'decimal' : undefined} value={c[k]} onChange={e => set(k, e.target.value)} style={inp} /></label>; return (
          <div key={j} style={{ ...card, marginBottom: 10, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
            {m('n', 'Denumire')}<label style={{ ...mic, display: 'block' }}>Situația<select id={`c${j}s`} value={c.s} onChange={e => set('s', e.target.value)} style={inp}>{STARI.map(s => <option key={s}>{s}</option>)}</select></label>
            {m('ac', 'Arie construită (mp)', 1)}{m('acd', 'Arie desfășurată (mp)', 1)}{m('rh', 'Regim de înălțime')}{m('h', 'Înălțime (m)', 1)}
            {ind.c.length > 1 && <button onClick={() => window.confirm(`Ștergi „${c.n || 'construcția'}”?`) && schimba(n => { n.ind.c.splice(j, 1) })} style={{ ...btn(), justifySelf: 'start' }}>Șterge</button>}
          </div>) })}
        <button onClick={() => schimba(n => { n.ind.c.push(cladGoala('Construcția ' + (n.ind.c.length + 1))) })} style={btn()}>Adaugă construcție</button>
        <p style={mic}>La aria desfășurată scrie doar ce intră în calculul CUT, de obicei fără subsoluri tehnice sau de parcare.</p>
        {isFinite(I.R[0].rez) && <div style={{ ...card, margin: '14px 0' }}><div style={{ fontSize: 17, fontWeight: 700 }}>POT {nf(I.R[0].rez)} %, CUT {nf(I.R[1].rez)}</div>
          <button onClick={treci} style={{ ...btn(), marginTop: 10 }}>Folosește-le în noua reglementare</button>{msg && <div role="status" style={{ ...mic, marginTop: 6 }}>{msg}</div>}</div>}
        {!isFinite(I.S) && <p style={{ color: T.amber, fontSize: 14 }}>{veche ? 'Confirmă' : 'Scrie'} suprafața terenului la „În vigoare”, ca să se calculeze POT și CUT.</p>}
        {sub('Noua reglementare, valori maxime')}
        <div style={grila}>{camp('p_pot', 'POT maxim (%)', 1)}{camp('p_cut', 'CUT maxim', 1)}{camp('p_rh', 'Regim de înălțime maxim')}{camp('p_h', 'Înălțime maximă (m)', 1)}{camp('p_ral', 'Retragere față de aliniament')}{camp('p_rlat', 'Retrageri laterale')}{camp('p_rsp', 'Retragere posterioară')}
          {rand('i-verde', 'Spațiu verde minim (%)', <input id="i-verde" inputMode="decimal" value={ind.verde} onChange={e => schimba(n => { n.ind.verde = e.target.value })} style={inp} />)}</div>
        {sub('Teren, spații verzi, parcaje')}
        <div style={grila}>{camp('p_verde', 'Spații verzi propuse (mp)', 1)}{[['parc', 'Locuri de parcare propuse'], ['ced', 'Teren cedat (mp)']].map(([k, l]) => rand('i-' + k, l, <input id={'i-' + k} inputMode="decimal" value={ind[k]} onChange={e => schimba(n => { n.ind[k] = e.target.value })} style={inp} />))}</div>
        {num(ind.ced) > 0 && <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 15 }}><input id="i-baza" type="checkbox" checked={!!ind.baza} onChange={e => schimba(n => { n.ind.baza = e.target.checked })} style={{ width: 22, height: 22, flex: 'none' }} />Calculează POT și CUT la terenul rămas după cedare</label>}
        {sub('Bilanț teritorial (mp)')}
        <p style={{ ...mic, margin: '0 0 10px' }}>Construcțiile se preiau din lista de sus.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)', gap: '8px 8px', alignItems: 'center', fontSize: 14 }}>
          <span /><span style={mic}>Existent</span><span style={mic}>Propus</span>
          {P.bil.map((b, j) => { const x = Bl.find(q => q.n === b.n); return !b.n ? null : <React.Fragment key={j}><span>{b.n}</span>{x?.con ? <><b>{nf(x.ex)}</b><b>{nf(x.pr)}</b></> : ['ex', 'pr'].map(k => <input key={k} id={`b${j}${k}`} aria-label={`${b.n}, ${k === 'ex' ? 'existent' : 'propus'}`} inputMode="decimal" value={b[k]} placeholder={k === 'pr' && !b.pr && x?.pr ? String(x.pr) : ''} onChange={e => schimba(n => { n.bil[j][k] = e.target.value })} style={{ ...inp, padding: '8px' }} />)}</React.Fragment> })}
          <b>Total</b>{['ex', 'pr'].map(k => <b key={k} style={{ color: gresit(k) ? T.amber : T.text }}>{nf(tot(k))}</b>)}
        </div>
        {['ex', 'pr'].some(gresit) && <p style={{ ...mic, color: T.amber }}>Totalul trebuie să fie egal cu terenul: {nf(I.S)} mp.</p>}
        {sub('Ce va fi admis')}{UTIL.map(([k, l]) => zona('r_' + k, l, puneR))}
        <button onClick={() => { setMod('tab'); setMsg('') }} style={btn(true)}>Vezi tabelul</button></>}

      {mod === 'tab' && <>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}><button onClick={descarca} style={btn(true)}>Descarcă Excel</button><span role="status" style={mic}>{msg}</span></div>
        {I.R.filter(r => [r.ex, r.vig, r.nou, r.rez].some(x => r.txt ? x : isFinite(x))).map(r => { const s1 = incadrare(r.rez, r.vig, r.reg), s2 = incadrare(r.rez, r.nou, r.reg), g = x => r.txt ? x || '–' : nf(x); return (
          <div key={r.k} data-ind={r.k} style={{ padding: '12px 0', borderBottom: `1px solid ${T.border}` }}><div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{r.l}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8 }}>{[['Existent', g(r.ex)], ['În vigoare', g(r.vig)], ['Nou', g(r.nou)], ['Rezultat', g(r.rez)]].map(([l, x]) => <div key={l}><div style={{ fontSize: 12, color: T.textMd }}>{l}</div><div style={{ fontSize: 15, fontWeight: l === 'Rezultat' ? 700 : 400, overflowWrap: 'anywhere' }}>{x}</div></div>)}</div>
            {(s1 || s2) && <div style={{ fontSize: 13, marginTop: 6 }}>{s1 && <span style={{ color: cul(s1), fontWeight: 600 }}>{s1} {s1 === 'Se încadrează' ? 'în cea în vigoare' : s1 === 'Depășește' ? 'reglementarea în vigoare' : 'cerut acum'}</span>}{s1 && s2 && ' · '}{s2 && <span style={{ color: cul(s2), fontWeight: 600 }}>{s2} {s2 === 'Se încadrează' ? 'în cea nouă' : s2 === 'Depășește' ? 'reglementarea nouă' : 'cerut de cea nouă'}</span>}</div>}
          </div>) })}
        <p style={{ ...mic, marginTop: 14 }}>În Excel ai și utilizările, bilanțul teritorial și lista construcțiilor. Tabelul se recalculează când schimbi valorile.</p></>}
    </div>)
}
