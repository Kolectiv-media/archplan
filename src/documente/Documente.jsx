// Fila „Documente”: datele se scriu o dată pe proiect și ajung în toate documentele
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { VECHI, FOC_VECHI, TIPURI, DOCUMENTE, CAMP, fisa, sectiuni, activ, lipsa, val, OFICIALE, IMOBIL, titluDoc, CATEGORII, propus, randuri } from './campuri.js'
import { compune, verificari, calc, fmt, num } from './compune.js'
import { CULNIV, docWord, cuFont } from './word.js'
import fontR from '../oferte/assets/Barlow-Regular.ttf?url'
import fontB from '../oferte/assets/Barlow-Bold.ttf?url'
import { coerenta, amprenta, stareText, neatins } from './coerenta.js'
import Indicatori from './Indicatori.jsx'
import Profil from './Profil.jsx'
import Cantitati from './Cantitati.jsx'
import ActeProiect from '../legislatie/ActeProiect.jsx'
import { useLegislatie } from '../legislatie/date.js'
import { inText, toate, stare as stareAct, OK as INVIG, VIITOR } from '../legislatie/acte.js'
import { formularWord } from './cerere.js'
import { CAMPURI_ACT, actGol, citesteAct, tineAct, cnpGresit } from './act.js'

const curat = x => JSON.parse(JSON.stringify(x))
const deSalvat = P => curat({ tip: P.tip, v: P.v, vecini: P.vecini, niv: P.niv, bil: P.bil, imob: P.imob, cat: P.cat, ind: P.ind, sg: P.sg, prof: P.prof, cant: P.cant, mod: Date.now() })

export default function Documente({ project, onSave, T, legislatie, onMemorii, onLegislatie }) {
  const { L } = useLegislatie()
  const [P, setP] = useState(() => fisa(project))
  const [act, setAct] = useState(() => citesteAct(project.id))
  const PA = useMemo(() => ({ ...P, act }), [P, act])   // doar pentru cerere; P e ce se salvează
  const scrieAct = a => { tineAct(project.id, a); setAct(a); setMsg('') }
  const [doc, setDoc] = useState(null)
  const [sect, setSect] = useState(null)
  const [mod, setMod] = useState('date')          // date | doc | ver
  const [stare, setStare] = useState('')
  const [msg, setMsg] = useState('')
  const timer = useRef(null), ultim = useRef(P), salvat = useRef(P.mod), sus = useRef(null)
  const onSaveRef = useRef(onSave); onSaveRef.current = onSave

  const salveaza = () => {
    clearTimeout(timer.current); timer.current = null
    const d = deSalvat(ultim.current); salvat.current = d.mod
    return Promise.resolve(onSaveRef.current(d)).then(
      () => { if (!timer.current) setStare('Salvat') },
      () => setStare('Nu s-a salvat. Verifică conexiunea și modifică din nou'))
  }
  const schimba = f => {
    const n = curat(ultim.current); f(n); ultim.current = n; setP(n); setStare('Se salvează…'); setMsg('')
    clearTimeout(timer.current); timer.current = setTimeout(salveaza, 900)
  }
  // la ieșire se salvează ce a rămas nescris
  useEffect(() => {
    const g = () => { if (timer.current) salveaza() }
    window.addEventListener('pagehide', g)
    return () => { window.removeEventListener('pagehide', g); g() }
  }, [])
  // modificări făcute pe alt dispozitiv
  useEffect(() => {
    const m = project.documente?.mod || 0
    if (m > salvat.current && !timer.current) { salvat.current = m; const n = fisa(project); ultim.current = n; setP(n) }
  }, [project])

  const inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44 }
  const btn = (plin) => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${plin ? T.accent : T.border}`, background: plin ? T.accent : 'transparent', color: plin ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const card = { background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }
  const mic = { fontSize: 13, color: T.textMd }

  // ── Fila „Legislație” ──
  if (legislatie) {
    if (P.cat === 'design') return <p style={{ padding: 16, fontSize: 15, color: T.textMd }}>Pentru design interior nu sunt încă șabloane de memoriu, deci nu avem unde să trecem actele.</p>
    const urb = P.cat === 'urbanism', camp = urb ? 'p_baza' : 'acte', d = urb ? 'pud' : 'arh'
    return <ActeProiect {...{ P, schimba, L, T, btn, mic, camp }} stareSalvare={stare} text={val(CAMP[camp], P)} fel={urb ? 'urb' : 'arh'} ctx={{ vechi: urb && P.v.p_regim === VECHI, focVechi: !urb && P.v.foc_reg === FOC_VECHI, locuinta: P.tip === 'locuinta' }} vezi={() => { setDoc(d); setSect(sectiuni(d, P)[0].id); setMod('doc'); onMemorii?.() }} />
  }

  // ── Lista documentelor ──
  if (!doc) return (
    <div style={{ padding: 16, maxWidth: 1000 }}>
      <div role="group" aria-label="Categoria" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginBottom: 14, maxWidth: 520 }}>
        {Object.entries(CATEGORII).map(([k, c]) => <button key={k} aria-pressed={P.cat === k} onClick={() => P.cat !== k && schimba(n => { n.cat = k })} style={{ ...btn(P.cat === k), padding: '8px 4px' }}>{c.t}</button>)}
      </div>
      {!CATEGORII[P.cat].d.length ? <p style={{ fontSize: 15, color: T.textMd }}>Pentru design interior nu sunt încă șabloane.</p> : <p style={{ ...mic, margin: '0 0 14px', fontSize: 14 }}>Alege ce vrei să generezi. Datele comune se scriu o singură dată și apar peste tot.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 10 }}>
        {CATEGORII[P.cat].d.map(k => [k, DOCUMENTE[k]]).map(([k, d]) => {
          const n = lipsa(P, k).length
          return (
            <button key={k} onClick={() => { setDoc(k); setSect(sectiuni(k, P)[0].id); setMod('date') }} style={{ ...card, textAlign: 'left', cursor: 'pointer', color: T.text, fontFamily: 'inherit' }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{d.t}</div>
              <div style={{ ...mic, margin: '4px 0 10px' }}>{d.d}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: n ? T.amber : T.green }}>{n ? `${n} date de completat` : 'Complet'}</div>
            </button>)
        })}
        {P.cat === 'arhitectura' && <button onClick={() => setDoc('cant')} style={{ ...card, textAlign: 'left', cursor: 'pointer', color: T.text, fontFamily: 'inherit' }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Listă de cantități</div>
          <div style={{ ...mic, margin: '4px 0 10px' }}>Din memoriu, plus câteva măsurători de pe planșe</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.accent }}>Tabel Excel</div>
        </button>}
        {P.cat === 'urbanism' && <button onClick={() => setDoc('ind')} style={{ ...card, textAlign: 'left', cursor: 'pointer', color: T.text, fontFamily: 'inherit' }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Indicatori urbanistici</div>
          <div style={{ ...mic, margin: '4px 0 10px' }}>POT, CUT și ce este admis: acum, propus și rezultat</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.accent }}>Tabel Excel</div>
        </button>}
        {P.cat === 'urbanism' && <button onClick={() => setDoc('prof')} style={{ ...card, textAlign: 'left', cursor: 'pointer', color: T.text, fontFamily: 'inherit' }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Profile stradale</div>
          <div style={{ ...mic, margin: '4px 0 10px' }}>Secțiunea străzii, cotată și la scară</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.accent }}>Imagine PNG sau desen DWG</div>
        </button>}
      </div>
    </div>)

  if (doc === 'cant') return <Cantitati {...{ P, schimba, stare, T, inp, btn, card, mic }} inapoi={() => setDoc(null)} memoriu={() => { setDoc('arh'); setSect(sectiuni('arh', P).find(x => x.f.some(f => f.k === 'niveluri'))?.id || sectiuni('arh', P)[0].id); setMod('date') }} />
  if (doc === 'prof') return <Profil {...{ P, schimba, stare, T, inp, btn, card, mic }} inapoi={() => setDoc(null)} />
  if (doc === 'ind') return <Indicatori {...{ P, schimba, stare, T, inp, btn, card, mic }} inapoi={() => setDoc(null)} />

  const S = sectiuni(doc, P), i = Math.max(0, S.findIndex(s => s.id === sect)), s = S[i]
  const mergi = id => { setSect(id); setMod('date'); sus.current?.scrollIntoView({ block: 'start' }) }

  const eticheta = (id, l, opt) => <label htmlFor={id} style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 5 }}>{l}{opt && <span style={{ ...mic, fontWeight: 400 }}> (opțional)</span>}</label>
  const mini = (id, l, el) => <label htmlFor={id} style={{ ...mic, display: 'block' }}>{l}{el}</label>
  const doi = { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }

  const propune = (n, f) => { const t = propus(f, P); n.v[f.id] = t; n.sg = { ...n.sg, [f.id]: amprenta(t) } }
  const laZi = f => stareText(f, P) && <div role="status" style={{ margin: '6px 0' }}><div style={{ fontSize: 13, color: T.amber, marginBottom: 6 }}>Datele proiectului s-au schimbat de când a fost propus textul.</div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => (neatins(f, P) || window.confirm('Ai modificat textul. Îl înlocuiești cu varianta nouă?')) && schimba(n => propune(n, f))} style={btn()}>Actualizează</button>
      <button onClick={() => schimba(n => { n.sg = { ...n.sg, [f.id]: amprenta(propus(f, P)) } })} style={btn()}>E corect așa</button></div></div>

  const camp = (f, k) => {
    if (f.g) return <h4 key={k} style={{ fontSize: 15, margin: '22px 0 12px', paddingBottom: 6, borderBottom: `1px solid ${T.border}` }}>{f.g}</h4>
    if (f.k === 'act') { if (!OFICIALE.includes(doc)) return null; const gr = cnpGresit(act.cnp), v = P.v, cine = v.sol_calitate === 'împuternicit al titularului' ? v.sol_imput : v.sol_tip === 'Firmă' ? v.sol_reprez : v.beneficiar; return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '22px 0 4px', paddingBottom: 6, borderBottom: `1px solid ${T.border}` }}>Actul de identitate al celui care semnează{cine ? `: ${cine}` : ''}</h4>
        <p style={{ ...mic, margin: '8px 0 12px' }}>Datele acestea ajung doar în documentul Word. Nu se salvează în proiect și dispar când închizi aplicația.</p>
        {CAMPURI_ACT.map(c => <div key={c.id} style={{ marginBottom: 16 }}>{eticheta('act-' + c.id, c.l, true)}
          <input id={'act-' + c.id} type={c.tip || 'text'} inputMode={c.num ? 'numeric' : undefined} autoComplete="off" autoCapitalize={c.id === 'serie' ? 'characters' : undefined} value={act[c.id]} onChange={e => scrieAct({ ...act, [c.id]: c.id === 'serie' ? e.target.value.toUpperCase() : e.target.value })} style={inp} />
          {c.id === 'cnp' && gr && <div role="status" style={{ ...mic, color: T.amber, marginTop: 4 }}>{gr}</div>}</div>)}
        {Object.values(act).some(Boolean) && <button onClick={() => scrieAct(actGol())} style={btn()}>Șterge datele din act</button>}</div>) }
    if (f.k === 'vecini') return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '18px 0 10px' }}>Vecinătăți</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: 10 }}>
          {P.vecini.map((v, j) => { const set = (c, x) => schimba(n => { n.vecini[j][c] = x }); return (
            <div key={v.n} style={card}><div style={{ fontWeight: 700, marginBottom: 6 }}>{v.n}</div><div style={doi}>
              {mini(`ve${j}c`, 'Vecin', <input id={`ve${j}c`} value={v.c} onChange={e => set('c', e.target.value)} style={inp} />)}
              {mini(`ve${j}l`, 'Lungime (m)', <input id={`ve${j}l`} inputMode="decimal" value={v.l} onChange={e => set('l', e.target.value)} style={inp} />)}
              {(doc === 'arh' || doc === 'ac') && mini(`ve${j}r`, 'Latura este', <select id={`ve${j}r`} value={v.r} onChange={e => set('r', e.target.value)} style={inp}>{['stradă', 'lateral', 'spate'].map(o => <option key={o}>{o}</option>)}</select>)}
              {(doc === 'arh' || doc === 'ac') && mini(`ve${j}d`, 'Distanța clădirii (m)', <input id={`ve${j}d`} inputMode="decimal" value={v.d} onChange={e => set('d', e.target.value)} style={inp} />)}
            </div></div>) })}
        </div></div>)
    if (f.k === 'niveluri') { const c = calc(P); return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '18px 0 4px' }}>Niveluri și încăperi</h4>
        <div style={{ ...mic, marginBottom: 10 }}>Desfășurată {fmt(c.acd) || 0} mp, utilă {fmt(c.au) || 0} mp{isFinite(c.pot) ? `, POT ${fmt(c.pot)} %` : ''}{isFinite(c.cut) ? `, CUT ${fmt(c.cut)}` : ''}</div>
        {P.niv.map((n, a) => (
          <div key={a} style={{ ...card, marginBottom: 10 }}><div style={doi}>
            {mini(`n${a}n`, 'Nivel', <input id={`n${a}n`} value={n.n} onChange={e => schimba(x => { x.niv[a].n = e.target.value })} style={inp} />)}
            {mini(`n${a}a`, 'Arie construită (mp)', <input id={`n${a}a`} inputMode="decimal" value={n.a} onChange={e => schimba(x => { x.niv[a].a = e.target.value })} style={inp} />)}</div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, fontSize: 14 }}><input type="checkbox" checked={!!n.cut} onChange={e => schimba(x => { x.niv[a].cut = e.target.checked })} style={{ width: 20, height: 20 }} />Intră în calculul CUT</label>
            {n.inc.map((r, b) => (
              <div key={b} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,5fr) minmax(0,3fr) 44px', gap: 6, marginBottom: 10 }}>
                <input aria-label="Încăpere" placeholder="Încăpere" value={r.n} onChange={e => schimba(x => { x.niv[a].inc[b].n = e.target.value })} style={inp} />
                <input aria-label="Arie utilă, mp" placeholder="mp" inputMode="decimal" value={r.a} onChange={e => schimba(x => { x.niv[a].inc[b].a = e.target.value })} style={inp} />
                <button aria-label="Șterge încăperea" onClick={() => schimba(x => { x.niv[a].inc.splice(b, 1) })} style={{ ...btn(), padding: 0 }}>×</button>
                <input aria-label="Pardoseală" placeholder="Pardoseală" value={r.p} onChange={e => schimba(x => { x.niv[a].inc[b].p = e.target.value })} style={{ ...inp, gridColumn: '1/3' }} />
              </div>))}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => schimba(x => { x.niv[a].inc.push({ n: '', a: '', p: '' }) })} style={btn()}>Adaugă încăpere</button>
              {P.niv.length > 1 && <button onClick={() => window.confirm(`Ștergi nivelul ${n.n || ''} cu toate încăperile?`) && schimba(x => { x.niv.splice(a, 1) })} style={btn()}>Șterge nivelul</button>}</div>
          </div>))}
        <button onClick={() => schimba(x => { x.niv.push({ n: 'Etaj ' + x.niv.length, a: '', cut: true, inc: [{ n: '', a: '', p: '' }] }) })} style={btn()}>Adaugă nivel</button></div>) }
    if (f.k === 'imobile') { const E = { cad: 'Număr cadastral', cf: 'Carte funciară', judet: 'Județul', loc: 'Localitatea', sat: 'Satul sau sectorul', str: 'Strada', nr: 'Numărul', sc: 'Scara', et: 'Etajul', ap: 'Apartamentul', cp: 'Codul poștal' }; return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '18px 0 4px' }}>Alte imobile</h4><div style={{ ...mic, marginBottom: 10 }}>Doar dacă cererea privește mai multe imobile. Primul este cel din proiect.</div>
        {P.imob.map((m, j) => <div key={j} style={{ ...card, marginBottom: 10 }}><div style={{ fontWeight: 700, marginBottom: 6 }}>Imobil {j + 2}</div><div style={doi}>
          {mini(`im${j}t`, 'Tip', <select id={`im${j}t`} value={m.tip} onChange={e => schimba(x => { x.imob[j].tip = e.target.value })} style={inp}>{['Teren', 'Construcții', 'Teren și construcții'].map(o => <option key={o}>{o}</option>)}</select>)}
          {Object.entries(E).map(([c, l]) => <React.Fragment key={c}>{mini(`im${j}${c}`, l, <input id={`im${j}${c}`} value={m[c]} onChange={e => schimba(x => { x.imob[j][c] = e.target.value })} style={inp} />)}</React.Fragment>)}</div>
          <button onClick={() => window.confirm(`Ștergi imobilul ${j + 2}?`) && schimba(x => { x.imob.splice(j, 1) })} style={{ ...btn(), marginTop: 10 }}>Șterge imobilul</button></div>)}
        {P.imob.length < 6 && <button onClick={() => schimba(x => { x.imob.push({ ...IMOBIL, judet: x.v.judet || '', loc: x.v.localitate || '' }) })} style={btn()}>Adaugă imobil</button>}</div>) }
    if (f.k === 'bilant') return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '18px 0 4px' }}>Bilanț teritorial (mp)</h4>
        <div style={{ ...mic, marginBottom: 10 }}>Existent {fmt(P.bil.reduce((t, b) => t + (num(b.ex) || 0), 0))} mp, propus {fmt(P.bil.reduce((t, b) => t + (num(b.pr) || 0), 0))} mp, teren {fmt(num(P.v.s_teren)) || '–'} mp</div>
        {P.bil.map((b, j) => (
          <div key={j} style={{ ...card, marginBottom: 8, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 6 }}>
            <input aria-label="Zona" placeholder="Zona" value={b.n} onChange={e => schimba(x => { x.bil[j].n = e.target.value })} style={{ ...inp, gridColumn: '1/3' }} />
            <input aria-label="Existent, mp" placeholder="Existent" inputMode="decimal" value={b.ex} onChange={e => schimba(x => { x.bil[j].ex = e.target.value })} style={inp} />
            <input aria-label="Propus, mp" placeholder="Propus" inputMode="decimal" value={b.pr} onChange={e => schimba(x => { x.bil[j].pr = e.target.value })} style={inp} />
          </div>))}
        <button onClick={() => schimba(x => { x.bil.push({ n: '', ex: '', pr: '' }) })} style={btn()}>Adaugă zonă</button></div>)
    if (!activ(f, P)) return null
    const id = 'd-' + f.id, v = val(f, P), dedus = f.auto && P.v[f.id] === undefined, set = x => schimba(n => { n.v[f.id] = x })
    const nota = f.auto && (dedus ? String(v).trim() && <div style={{ ...mic, marginTop: 4 }}>Preluat din memoriu. Poți modifica.</div> : <button onClick={() => schimba(n => { delete n.v[f.id] })} style={{ ...btn(), marginTop: 6 }}>Revino la datele din memoriu</button>)
    if (f.k === 'chk') return <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 15, marginBottom: 14 }}><input id={id} type="checkbox" checked={!!v} onChange={e => set(e.target.checked)} style={{ width: 22, height: 22, flex: 'none' }} /><span>{f.l}{f.h && <span style={{ ...mic, display: 'block' }}>{f.h}</span>}</span></label>
    if (f.k === 'multi') { const a = String(v).split('|').filter(Boolean); return (
      <fieldset key={k} style={{ border: 0, padding: 0, margin: '0 0 18px' }}><legend style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{f.l}</legend>
        {Object.entries(f.grupe).map(([g, o]) => <div key={g} style={{ ...card, marginBottom: 8 }}>{g && <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{g}</div>}
          {o.map(x => { const c = g ? g + ': ' + x : x, on = a.includes(c); return <label key={x} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 40, fontSize: 14 }}><input type="checkbox" checked={on} onChange={() => set((on ? a.filter(y => y !== c) : [...a, c]).join('|'))} style={{ width: 20, height: 20, flex: 'none' }} />{x}</label> })}</div>)}
        {f.h && <div style={mic}>{f.h}</div>}{nota}
      </fieldset>) }
    if (f.k === 'tabel') { const Q = String(v).split('\n').filter(r => r !== '').map(r => r.split('|')), pune = q => set(q.map(r => f.cap.map((_, i) => (r[i] || '').replace(/[|\n]/g, ' ')).join('|')).join('\n')); return (
      <div key={k} style={{ marginBottom: 18 }}><h4 style={{ fontSize: 15, margin: '18px 0 4px' }}>{f.l}<span style={{ ...mic, fontWeight: 400 }}> (opțional)</span></h4>{f.h && <div style={{ ...mic, marginBottom: 8 }}>{f.h}</div>}
        {Q.map((r, a) => <div key={a} style={{ ...card, marginBottom: 8, ...doi }}>{f.cap.map((c, i) => <div key={i} style={{ gridColumn: f.w[i] > 34 ? '1/3' : undefined }}>{mini(`${id}-${a}-${i}`, c, f.w[i] > 34 ? <textarea id={`${id}-${a}-${i}`} rows={2} value={r[i] || ''} onChange={e => pune(Q.map((q, z) => z === a ? Object.assign([...q], { [i]: e.target.value }) : q))} style={{ ...inp, resize: 'vertical' }} /> : <input id={`${id}-${a}-${i}`} value={r[i] || ''} onChange={e => pune(Q.map((q, z) => z === a ? Object.assign([...q], { [i]: e.target.value }) : q))} style={inp} />)}</div>)}
          <button onClick={() => pune(Q.filter((_, z) => z !== a))} style={{ ...btn(), justifySelf: 'start' }}>Șterge rândul</button></div>)}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => pune([...Q, f.cap.map(() => '')])} style={btn()}>Adaugă rând</button>{!Q.length && propus(f, P) && <button onClick={() => schimba(n => propune(n, f))} style={btn()}>Folosește tabelul propus</button>}</div>{laZi(f)}</div>) }
    const sug = propus(f, P)
    return (
      <div key={k} style={{ marginBottom: 16 }}>{eticheta(id, f.l, !f.r && f.k !== 'sel')}
        {f.k === 'area' ? <textarea id={id} value={v} onChange={e => set(e.target.value)} rows={Math.min(10, Math.max(2, String(v).split('\n').length, Math.ceil(String(v).length / 60)))} style={{ ...inp, resize: 'vertical' }} />
          : f.k === 'sel' ? <select id={id} value={v} onChange={e => set(e.target.value)} style={inp}>{f.o.map(o => <option key={o} value={o}>{o || 'Alege'}</option>)}</select>
          : <input id={id} type={f.k === 'date' ? 'date' : 'text'} inputMode={f.k === 'num' ? 'decimal' : undefined} value={v} onChange={e => set(e.target.value)} style={inp} />}
        {f.h && <div style={{ ...mic, marginTop: 4 }}>{f.h}</div>}{nota}
        {(f.id === 'acte' || f.id === 'p_baza') && onLegislatie && <button onClick={onLegislatie} style={{ ...btn(), marginTop: 6, marginRight: 8 }}>Alege din Legislație</button>}
        {laZi(f)}{sug && !v && <button onClick={() => schimba(n => propune(n, f))} style={{ ...btn(), marginTop: 6 }}>Folosește textul propus</button>}
      </div>)
  }

  const descarca = async () => {
    setMsg('Pregătesc fișierul…')
    try {
      let b
      if (OFICIALE.includes(doc)) b = await formularWord(doc, PA)
      else { const D = await import('docx'); b = await cuFont(await D.Packer.toBlob(docWord(D, compune(doc, P), P, titluDoc(doc, P)))) }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b)
      a.download = `${[P.v.nr, DOCUMENTE[doc].t].filter(Boolean).join(' - ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .-]/g, ' ')}.docx`
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      setMsg('Fișier descărcat')
    } catch (e) { console.error('docx:', e); setMsg('Fișierul nu a putut fi creat. Încearcă din nou') }
  }
  const citate = doc === 'arh' || doc === 'pud' ? inText(val(CAMP[doc === 'pud' ? 'p_baza' : 'acte'], P), toate(L)).map(a => ({ a, s: stareAct(a, L) })).filter(x => x.s.s !== INVIG).map(({ a, s }) => ({ c: 'warn', t: s.s === VIITOR ? `${a.n} devine obligatoriu la 21.12.2028. Îl citezi doar dacă îl cere tema de proiectare` : s.f === 'red' ? `${a.n} nu mai este în vigoare, dar este citat în memoriu` : `${a.n} nu este confirmat ca fiind în vigoare. Verifică-l înainte să depui memoriul` })) : []
  const ORD = ['err', 'warn', 'ok'], ver = [...verificari(doc, PA), ...coerenta(doc, P), ...citate].sort((a, b) => ORD.indexOf(a.c) - ORD.indexOf(b.c))
  const nev = ver.filter(x => x.c !== 'ok').length

  return (
    <div ref={sus} style={{ padding: 16, maxWidth: 900, color: T.text }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <button onClick={() => setDoc(null)} style={btn()}>Toate memoriile</button>
        <div style={{ flex: '1 1 200px' }}><div style={{ fontSize: 17, fontWeight: 700 }}>{DOCUMENTE[doc].t}</div><div role="status" style={mic}>{stare}</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginBottom: 16 }}>
        {[['date', 'Date'], ['doc', 'Document'], ['ver', `Verificări${nev ? ` (${nev})` : ''}`]].map(([k, l]) => <button key={k} aria-pressed={mod === k} onClick={() => setMod(k)} style={{ ...btn(mod === k), padding: '8px 4px' }}>{l}</button>)}
      </div>

      {mod === 'date' && <>
        {eticheta('d-sect', 'Secțiunea')}
        <select id="d-sect" value={s.id} onChange={e => mergi(e.target.value)} style={{ ...inp, fontWeight: 600 }}>
          {S.map((x, j) => { const n = lipsa(P, doc, x.id).length, lg = x.f.filter(f => f.lung), g = lg.filter(f => String(P.v[f.id] ?? '').trim()).length; return <option key={x.id} value={x.id}>{j + 1}. {x.t}{n ? ` – ${n} de completat` : lg.length ? ` – ${g} din ${lg.length}` : ' – complet'}</option> })}
        </select>
        {(doc === 'arh' || s.id === 'ac_mem') && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '12px 0 0' }}>{Object.entries(TIPURI).map(([k, l]) => <button key={k} aria-pressed={P.tip === k} onClick={() => schimba(n => { n.tip = k })} style={btn(P.tip === k)}>{l}</button>)}</div>}
        {s.f.some(f => f.lung) && <div style={{ ...card, marginTop: 14 }}>
          <div style={{ fontSize: 14, marginBottom: 10 }}>Câmpurile de aici sunt opționale și apar în memoriu doar dacă sunt completate. Textele propuse sunt generale: citește-le și adaptează-le proiectului.</div>
          {(() => { const L = s.f.filter(f => f.lung && f.sug && activ(f, P) && !String(P.v[f.id] ?? '').trim() && propus(f, P)); return L.length ? <button onClick={() => schimba(n => { L.forEach(f => propune(n, f)) })} style={btn(true)}>Completează {L.length} texte propuse</button> : <div style={mic}>Textele propuse sunt completate.</div> })()}</div>}
        <div style={{ marginTop: 18 }}>{s.f.map(camp)}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 18 }}>
          {i ? <button onClick={() => mergi(S[i - 1].id)} style={btn()}>Înapoi</button> : <span />}
          {i < S.length - 1 ? <button onClick={() => mergi(S[i + 1].id)} style={btn(true)}>Continuă: {S[i + 1].t}</button> : <button onClick={() => { setMod('ver'); sus.current?.scrollIntoView() }} style={btn(true)}>Vezi verificările</button>}
        </div></>}

      {mod === 'doc' && <>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}><button onClick={descarca} style={btn(true)}>Descarcă Word</button><span role="status" style={mic}>{msg}</span></div>
{OFICIALE.includes(doc) ? <Oficial key={doc} tip={doc} P={PA} T={T} lipsa={lipsa(P, doc)} mergi={mergi} /> : <Foaie P={P} doc={doc} onGol={t => { const f = lipsa(P, doc).find(x => x.l.replace(/ \(.*?\)$/, '') === t); if (f) mergi(f.sect) }} />}</>}

      {mod === 'ver' && <>
        {ver.map((x, j) => <div key={j} style={{ padding: '10px 0', borderBottom: `1px solid ${T.border}`, fontSize: 15 }}><b style={{ display: 'block', fontSize: 13, color: { err: T.red, warn: T.amber, ok: T.green }[x.c] }}>{{ err: 'De corectat', warn: 'De verificat', ok: 'În regulă' }[x.c]}</b>{x.t}</div>)}
        {lipsa(P, doc).length > 0 && <><h4 style={{ fontSize: 15, margin: '20px 0 10px' }}>Date care lipsesc</h4><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{lipsa(P, doc).map(f => <button key={f.id} onClick={() => { mergi(f.sect); setTimeout(() => { const e = document.getElementById('d-' + f.id); e?.scrollIntoView({ block: 'center' }); e?.focus() }, 60) }} style={{ ...btn(), textAlign: 'left' }}>{f.l}</button>)}</div></>}</>}
    </div>)
}

function Foaie({ P, doc, onGol }) {
  const B = useMemo(() => compune(doc, P), [P, doc])
  const R = r => r.map((x, i) => x.m ? <mark key={i} onClick={() => onGol(/completat: (.*)\]/.exec(x.s)?.[1])} style={{ background: '#ffe95c', color: '#000', cursor: 'pointer' }}>{x.s}</mark> : x.b ? <b key={i}>{x.s}</b> : <React.Fragment key={i}>{x.s}</React.Fragment>)
  const td = { border: '1px solid #9a9a9a', padding: '4px 6px', textAlign: 'left', verticalAlign: 'top', overflowWrap: 'break-word' }, tb = { borderCollapse: 'collapse', width: '100%', marginBottom: 12, fontSize: 13.5, tableLayout: 'fixed' }, gri = { ...td, background: '#ddd', fontWeight: 700 }
  return (
    <div style={{ background: '#fff', color: '#111', padding: 'clamp(14px,4%,44px)', fontSize: 15, lineHeight: 1.5, fontFamily: 'SKB,Calibri,sans-serif', borderRadius: 4 }}><style>{`@font-face{font-family:SKB;src:url(${fontR});font-display:swap}@font-face{font-family:SKB;font-weight:700;src:url(${fontB});font-display:swap}`}</style>
      {doc !== 'cerere' && <div style={{ background: '#e8e8e8', textAlign: 'right', padding: '4px 6px', fontSize: 12 }}><b style={{ display: 'block' }}>{[P.v.nr, P.v.denumire].filter(Boolean).join(' – ')}</b>{[P.v.adresa, P.v.localitate, P.v.judet].filter(Boolean).join(', ')}</div>}
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: 27, lineHeight: 1.2, margin: '30px 0' }}>{titluDoc(doc, P)}{doc !== 'cerere' && <div style={{ fontSize: 18, color: '#7a1f2b', marginTop: 8 }}>{P.v.denumire}</div>}</div>
      {B.map((b, i) => {
        if (b.t === 'h1') return <h3 key={i} style={{ fontSize: 23, lineHeight: 1.2, margin: '28px 0 10px' }}>{b.n} {b.s}</h3>
        if (b.t === 'h2') return <h4 key={i} style={{ fontSize: 18, lineHeight: 1.3, background: '#ddd', padding: '3px 6px', margin: '16px 0 8px' }}>{b.n} {b.s}</h4>
        if (b.t === 'p' || b.t === 'pc') return <p key={i} style={{ margin: '0 0 8px', fontSize: b.r.length === 1 && b.r[0].b ? 16.5 : undefined, whiteSpace: 'pre-line', overflowWrap: 'anywhere', textAlign: b.t === 'pc' ? 'center' : undefined }}>{R(b.r)}</p>
        if (b.t === 'chk') return <div key={i} style={{ margin: '0 0 10px' }}>{b.items.map((x, j) => <div key={j} style={{ fontWeight: x.on ? 700 : 400 }}>{x.on ? '☒' : '☐'} {x.s}</div>)}</div>
        if (b.t === 'ul') return <ul key={i} style={{ paddingLeft: 22, margin: '0 0 10px' }}>{b.rows.map((x, j) => <li key={j}>{x}</li>)}</ul>
        if (b.t === 'kv') return <table key={i} style={tb}><tbody>{b.rows.map(([l, r], j) => <tr key={j}><td style={{ ...td, width: '38%', background: '#f4f4f4' }}>{l}</td><td style={{ ...td, fontWeight: r.some(x => x.m) ? 400 : 700 }}>{R(r)}</td></tr>)}</tbody></table>
        if (b.t === 'tab') return <table key={i} style={{ ...tb, fontSize: b.cap.length > 4 ? 11 : 13 }}><thead><tr>{b.cap.map((c, j) => <th key={j} style={{ ...gri, width: b.w[j] + '%' }}>{c}</th>)}</tr></thead><tbody>{b.rows.map((q, j) => <tr key={j}>{q.map((x, z) => <td key={z} style={td}>{typeof x === 'string' ? x : R(x)}</td>)}</tr>)}</tbody></table>
        if (b.t === 'niv') return <table key={i} style={tb}><thead><tr><th style={gri}>Încăpere</th><th style={gri}>Pardoseală</th><th style={{ ...gri, width: 80, textAlign: 'right' }}>mp</th></tr></thead><tbody>{b.rows.map((n, j) => { const f = { ...td, background: '#' + CULNIV[j % 5] }; return <React.Fragment key={j}><tr><td colSpan={3} style={{ ...f, fontWeight: 700 }}>{n.n}</td></tr>{n.inc.map((x, z) => <tr key={z}><td style={td}>{x.n}</td><td style={td}>{x.p}</td><td style={{ ...td, textAlign: 'right' }}>{x.a ? fmt(num(x.a)) : ''}</td></tr>)}<tr><td colSpan={2} style={{ ...f, textAlign: 'right' }}>Total {n.n.toLowerCase()}</td><td style={{ ...f, textAlign: 'right', fontWeight: 700 }}>{fmt(n.tot)}</td></tr></React.Fragment> })}<tr><td colSpan={2} style={{ ...td, textAlign: 'right', background: '#f6d55c', fontWeight: 700 }}>Total arie utilă</td><td style={{ ...td, textAlign: 'right', background: '#f6d55c', fontWeight: 700 }}>{fmt(b.tot)}</td></tr></tbody></table>
        if (b.t === 'semn') return <p key={i} style={{ marginTop: 36 }}>Întocmit,<br />{R(b.r)}</p>
        return null
      })}
    </div>)
}

// Previzualizarea formularului oficial: chiar fișierul Word, afișat pe ecran
function Oficial({ tip, P, T, lipsa, mergi }) {
  const loc = useRef(null), cadru = useRef(null), [stare, setStare] = useState('Se pregătește formularul…')
  useEffect(() => {
    let viu = true
    Promise.all([import('docx-preview'), formularWord(tip, P)]).then(async ([d, b]) => {
      if (!viu || !loc.current) return
      await d.renderAsync(b, loc.current, null, { inWrapper: false, ignoreLastRenderedPageBreak: true, className: 'formular' })
      const pag = loc.current.querySelector('section'); if (!viu || !pag) return
      const k = Math.min(1, cadru.current.clientWidth / pag.offsetWidth); loc.current.style.transform = `scale(${k})`; loc.current.style.width = pag.offsetWidth + 'px'; cadru.current.style.height = loc.current.offsetHeight * k + 'px'; setStare('')
    }).catch(e => { console.error('cerere:', e); if (viu) setStare('Previzualizarea nu s-a putut încărca. Poți descărca fișierul Word.') })
    return () => { viu = false }
  }, [P])
  return <>
    {lipsa.length > 0 && <div style={{ marginBottom: 12, fontSize: 14, color: T.textMd }}>Mai lipsesc: {lipsa.map((f, i) => <React.Fragment key={f.id}>{i > 0 && ', '}<button onClick={() => mergi(f.sect)} style={{ background: 'none', border: 0, padding: '4px 0', color: T.accent, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>{f.l}</button></React.Fragment>)}</div>}
    <p style={{ margin: '0 0 12px', fontSize: 13, color: T.textMd }}>{P.act?.cnp && P.act?.nr ? 'Semnătura se pune de mână.' : 'Semnătura se pune de mână. CNP-ul și actul de identitate le poți scrie la „Solicitant”.'} Rubrica de sus o completează autoritatea.</p>
    <div role="status" style={{ fontSize: 14, color: T.textMd }}>{stare}</div>
    <div ref={cadru} style={{ width: '100%', overflow: 'hidden', background: '#fff' }}><div ref={loc} style={{ transformOrigin: '0 0', color: '#000' }} /></div></>
}
