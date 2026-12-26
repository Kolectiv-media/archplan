// Biblioteca de acte a biroului: listă, căutare, fișa actului, notițe
import React, { useState, useEffect, useRef } from 'react'
import { TEME, cauta, stare, toate, dataRo, linkBun, inText, CONF, INLOC } from './acte.js'
import { useLegislatie } from './date.js'
import { checkOwner } from '../lib/db.js'

const azi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const lista = x => !x ? [] : Object.entries(x)

export default function Legislatie({ user, T, proiecte = [], onProiect, onBack }) {
  const { L, gata, scrie, cheie } = useLegislatie(), [eu, setEu] = useState(false)
  const [q, setQ] = useState(''), [tema, setTema] = useState('Toate'), [id, setId] = useState(null), [ed, setEd] = useState(null), [nt, setNt] = useState(null), [msg, setMsg] = useState('')
  const sus = useRef(null), loc = useRef(0)
  useEffect(() => { checkOwner(user.email).then(setEu, () => {}) }, [user.email])
  const cadru = () => { let e = sus.current?.parentElement; while (e && e.scrollHeight <= e.clientHeight + 1) e = e.parentElement; return e || document.scrollingElement }
  const deschide = x => { loc.current = cadru()?.scrollTop || 0; setMsg(''); setNt(null); setId(x); requestAnimationFrame(() => cadru()?.scrollTo?.(0, 0)) }
  const inapoi = () => { setId(null); setEd(null); setMsg(''); requestAnimationFrame(() => cadru()?.scrollTo?.(0, loc.current)) }
  const fa = (d, bun) => scrie(d).then(() => { setMsg(bun); return true }, () => { setMsg('Nu s-a salvat. Verifică conexiunea și încearcă din nou'); return false })

  const A = toate(L), inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44 }
  const btn = p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box' })
  const mic = { fontSize: 14, color: T.textMd, lineHeight: 1.45 }, h3 = { fontSize: 17, fontWeight: 700, margin: 0 }, linie = { borderTop: `1px solid ${T.border}`, padding: '12px 0' }
  const Stare = ({ a }) => { const s = stare(a, L); return <span style={{ fontSize: 14, fontWeight: 600, color: T[s.f] }}>{s.s}</span> }
  const rand = (idc, l, x) => <div style={{ marginBottom: 14 }}><label htmlFor={idc} style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 5 }}>{l}</label>{x}</div>

  // ── Formular: act nou sau modificat ──
  if (ed) { const c = (k, l, o = {}) => rand('lg-' + k, l, o.area ? <textarea id={'lg-' + k} rows={2} value={ed[k] || ''} onChange={e => setEd({ ...ed, [k]: e.target.value })} style={{ ...inp, resize: 'vertical' }} /> : <input id={'lg-' + k} type="text" inputMode={o.url ? 'url' : undefined} autoCapitalize={o.url ? 'off' : undefined} value={ed[k] || ''} placeholder={o.p} onChange={e => setEd({ ...ed, [k]: e.target.value })} style={inp} />)
    const dublu = ed.n?.trim() && A.find(a => a.id !== ed.id && inText(ed.n, [a]).length), rau = ed.t?.trim() && !linkBun(ed.t)
    return <div ref={sus} style={{ maxWidth: 700, color: T.text }}><h2 style={{ fontSize: 20, margin: '0 0 16px' }}>{ed.id ? 'Modifică actul' : 'Act nou'}</h2>
      {c('n', 'Numele actului', { p: 'ex. HG nr. 123/2026' })}{c('d', 'Despre ce este', { area: 1 })}
      {rand('lg-tema', 'Tema', <select id="lg-tema" value={ed.tema || 'Altele'} onChange={e => setEd({ ...ed, tema: e.target.value })} style={inp}>{[...TEME, 'Altele'].map(t => <option key={t}>{t}</option>)}</select>)}
      {c('t', 'Link către text (opțional)', { url: 1, p: 'https://' })}{c('pub', 'Unde este publicat (opțional)')}
      {dublu && <p role="status" style={{ ...mic, color: T.amber }}>„{dublu.n}” este deja în listă.</p>}{rau && <p role="status" style={{ ...mic, color: T.amber }}>Linkul trebuie să înceapă cu https://</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button style={{ ...btn(true), opacity: !ed.n?.trim() || dublu || rau ? .5 : 1 }} disabled={!ed.n?.trim() || !!dublu || !!rau} onClick={async () => { const k = ed.id || cheie(), d = Object.fromEntries(['n', 'd', 'tema', 't', 'pub'].map(x => [x, (ed[x] || '').trim()]).filter(x => x[1])); if (await fa({ ['acte/' + k]: d }, 'Salvat')) { setEd(null); setId(k) } }}>Salvează</button>
        <button style={btn()} onClick={() => { setEd(null); setMsg('') }}>Renunță</button></div><p role="status" style={mic}>{msg}</p></div> }

  // ── Fișa actului ──
  const a = id && A.find(x => x.id === id)
  if (a) { const s = stare(a, L), note = lista(L.note?.[a.id]), F = proiecte.filter(p => !p._isCollab && ['acte', 'p_baza'].some(k => inText(p.documente?.v?.[k], A).some(x => x.id === a.id)))
    const D = [['Publicat', a.pub], ['Observații', a.o], ['Verificat', s.data && `${dataRo(s.data)}${s.eu ? ', de tine' : ''}`]].filter(x => x[1])
    return <div ref={sus} style={{ maxWidth: 700, color: T.text }}>
      <button style={btn()} onClick={inapoi}>Toate actele</button>
      <h2 style={{ fontSize: 26, lineHeight: 1.2, margin: '18px 0 6px' }}>{a.n}</h2><p style={{ fontSize: 16, lineHeight: 1.45, margin: '0 0 8px' }}>{a.d}</p><Stare a={a} />
      <dl style={{ margin: '18px 0', display: 'grid', gridTemplateColumns: '100px minmax(0,1fr)', gap: '10px 12px', fontSize: 14, lineHeight: 1.45 }}>{D.map(([k, v]) => <React.Fragment key={k}><dt style={{ color: T.textMd }}>{k}</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{v}</dd></React.Fragment>)}</dl>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {linkBun(a.t) ? <a href={a.t} target="_blank" rel="noopener noreferrer" style={btn(true)}>{a.alta === 2 ? 'Deschide pagina ministerului' : 'Deschide textul'}</a> : <span style={mic}>Nu are link către text.</span>}
        {eu && gata && s.s !== INLOC && <button style={btn()} onClick={() => fa({ ['ok/' + a.id]: { data: azi() } }, 'Notat: în vigoare, verificat azi')}>Am verificat azi, este în vigoare</button>}
        {eu && gata && (s.s === INLOC ? <button style={btn()} onClick={() => fa({ ['ok/' + a.id]: null }, 'Marcajul a fost scos')}>Scoate marcajul</button> : <button style={btn()} onClick={() => window.confirm(`Marchezi „${a.n}” ca act care nu mai este în vigoare? Nu va mai fi propus în proiecte.`) && fa({ ['ok/' + a.id]: { data: azi(), nu: true } }, 'Notat')}>Nu mai este în vigoare</button>)}</div>
      {a.alta === 1 && <p style={{ ...mic, margin: '10px 0 0' }}>Linkul nu duce la Portalul Legislativ. Compară textul cu Monitorul Oficial.</p>}
      <p role="status" style={{ ...mic, minHeight: 20, margin: '10px 0' }}>{msg}</p>
      {eu && gata && <section><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}><h3 style={h3}>Notițele mele</h3>{!nt && <button style={btn()} onClick={() => setNt({ k: '', t: '', x: '' })}>Adaugă notiță</button>}</div>
        {nt && <div style={linie}>{rand('nt-t', 'Titlu', <input id="nt-t" value={nt.t} placeholder="ex. Lățimi de evacuare" onChange={e => setNt({ ...nt, t: e.target.value })} style={inp} />)}{rand('nt-x', 'Articolul și ce ai reținut', <textarea id="nt-x" rows={3} value={nt.x} onChange={e => setNt({ ...nt, x: e.target.value })} style={{ ...inp, resize: 'vertical' }} />)}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button style={btn(true)} disabled={!nt.t.trim() && !nt.x.trim()} onClick={async () => { if (await fa({ [`note/${a.id}/${nt.k || cheie()}`]: { t: nt.t.trim(), x: nt.x.trim() } }, 'Notiță salvată')) setNt(null) }}>Salvează notița</button><button style={btn()} onClick={() => setNt(null)}>Renunță</button>
            {nt.k && <button style={btn()} onClick={async () => { if (window.confirm('Ștergi notița?') && await fa({ [`note/${a.id}/${nt.k}`]: null }, 'Notiță ștearsă')) setNt(null) }}>Șterge</button>}</div></div>}
        {note.filter(([k]) => k !== nt?.k).map(([k, n]) => <button key={k} onClick={() => setNt({ k, t: n.t || '', x: n.x || '' })} style={{ ...linie, display: 'block', width: '100%', background: 'none', border: 0, borderTop: `1px solid ${T.border}`, textAlign: 'left', color: T.text, fontFamily: 'inherit', cursor: 'pointer' }}><span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{n.t || 'Notiță'}</span><span style={{ ...mic, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{n.x}</span></button>)}
        {!note.length && !nt && <p style={{ ...mic, margin: 0 }}>Încă nu ai notițe la acest act.</p>}</section>}
      {F.length > 0 && <section style={{ marginTop: 22 }}><h3 style={h3}>Citat în proiecte</h3>{F.map(p => <button key={p.id} onClick={() => onProiect?.(p)} style={{ display: 'block', background: 'none', border: 0, padding: 0, minHeight: 44, color: T.accent, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left' }}>{p.name}</button>)}</section>}
      {eu && a.al && <div style={{ display: 'flex', gap: 8, marginTop: 22, flexWrap: 'wrap' }}><button style={btn()} onClick={() => { setMsg(''); setEd({ ...a }) }}>Modifică actul</button><button style={btn()} onClick={async () => { if (window.confirm(`Ștergi „${a.n}” din listă, cu notițele lui?`) && await fa({ ['acte/' + a.id]: null, ['note/' + a.id]: null, ['ok/' + a.id]: null }, '')) inapoi() }}>Șterge actul</button></div>}
    </div> }

  // ── Lista ──
  const teme = ['Toate', ...[...TEME, 'Altele'].filter(t => A.some(x => (x.tema || 'Altele') === t))], R = A.filter(x => (tema === 'Toate' || (x.tema || 'Altele') === tema) && cauta(x, q)), nec = A.filter(x => stare(x, L).s === CONF).length
  return <div ref={sus} style={{ maxWidth: 900, color: T.text }}>
    {onBack && <button style={{ ...btn(), marginBottom: 14 }} onClick={onBack}>Proiecte</button>}
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 12 }}><h2 style={{ fontSize: 20, margin: 0 }}>Legislație și normative</h2>{eu && gata && <button style={btn()} onClick={() => { setMsg(''); setEd({ tema: tema === 'Toate' ? 'Urbanism' : tema }) }}>Adaugă act</button>}</div>
    <input aria-label="Caută act" placeholder="Caută: P118, balustrade, însorire" value={q} onChange={e => setQ(e.target.value)} style={inp} />
    <div role="group" aria-label="Tema" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', padding: '12px 0' }}>{teme.map(t => <button key={t} aria-pressed={t === tema} onClick={() => setTema(t)} style={{ ...btn(t === tema), borderRadius: 22, flex: 'none', fontWeight: 500 }}>{t}</button>)}</div>
    <p style={{ ...mic, margin: '0 0 4px' }}>{R.length === 1 ? '1 act' : `${R.length} ${R.length >= 20 || !R.length ? 'de ' : ''}acte`}{tema === 'Toate' && !q && nec ? `, din care ${nec} de confirmat` : ''}. Lista este din 26.12.2026.</p>
    {R.map(x => <button key={x.id} data-act={x.id} onClick={() => deschide(x.id)} style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', textAlign: 'left', background: 'none', border: 0, borderTop: `1px solid ${T.border}`, padding: '14px 0', color: T.text, fontFamily: 'inherit', cursor: 'pointer' }}><span style={{ fontSize: 16, fontWeight: 700 }}>{x.n}</span><span style={mic}>{x.d}</span><Stare a={x} /></button>)}
    {!R.length && <p style={{ ...mic, fontSize: 15 }}>Niciun act găsit. Încearcă alt cuvânt{eu ? ' sau apasă „Adaugă act”' : ''}.</p>}
  </div>
}
