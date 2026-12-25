import React, { useState, useEffect, useRef } from 'react'
import { STARI, MODURI, TVA, FAZE, TARIFE, tarif, valoare, total, eur, zi, azi, panaLa, numar, nou, cuTarife, probleme, publica, amprenta, arr, BONUS, NOTA } from './calcul.js'
import { ascultaOferte, ascultaSetari, salveazaOferta, salveazaSetari, codLink, publicaLink, stergeLink, stergeOferta } from './baza.js'
import { suma } from '../lib/bani.js'
import Foaie from './Foaie.jsx'

const stil = T => ({
  inp: { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44, marginTop: 4 },
  lab: { display: 'block', fontSize: 13, color: T.textMd, marginBottom: 12, minWidth: 0 },
  card: { background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, marginBottom: 12, minWidth: 0 },
  btn: p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,210px),1fr))', gap: '0 12px' },
  h3: { fontSize: 16, margin: '0 0 12px' }, mic: { fontSize: 13, color: T.textMd },
})
const culoare = (T, s) => ({ ciorna: T.textMd, trimisa: T.accent, acceptata: T.green, refuzata: T.red }[s] || T.textMd)
const expirata = o => o.stare === 'trimisa' && panaLa(o) && panaLa(o) < azi()

export default function Oferte({ user, T, deschis, cereCod, onProiect, onDeschideProiect, toast }) {
  const [oferte, setOferte] = useState(null), [set, setSet] = useState(null), [err, setErr] = useState(false)
  const [sel, setSel] = useState(null), [tarife, setTarife] = useState(false), [filtru, setFiltru] = useState('toate')
  const S = stil(T)
  useEffect(() => { const a = ascultaOferte(user.uid, x => { setOferte(x); setErr(false) }, () => setErr(true)), b = ascultaSetari(user.uid, setSet); return () => { a(); b() } }, [user.uid])

  if (err) return <p style={S.mic}>Ofertele nu s-au putut încărca. Verifică conexiunea și reîncarcă pagina.</p>
  if (!oferte || !set) return <p style={S.mic}>Se încarcă ofertele…</p>
  const id = () => 'of' + Date.now().toString(36) + codLink().slice(-5)
  if (tarife && deschis) return <Tarife {...{ user, T, set, S }} onBack={() => setTarife(false)} />
  if (sel) return <Editor key={sel.id} {...{ user, T, S, set, oferte, onProiect, onDeschideProiect, toast }} init={oferte.find(o => o.id === sel.id) || sel} onBack={() => setSel(null)} onCopie={o => { const { token, trimis, amprenta: _, proiectId, modificat, ...r } = o; setSel({ ...r, id: id(), nr: numar(oferte), data: azi(), stare: 'ciorna', creat: Date.now() }) }} />

  const v = oferte.filter(o => filtru === 'toate' || o.stare === filtru)
  return (
    <div style={{ color: T.text, maxWidth: 900 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, margin: 0, flex: '1 1 70px' }}>Oferte</h2>
        <button style={S.btn()} onClick={() => cereCod(() => setTarife(true))}>Tarife și texte</button>
        <button style={S.btn(true)} onClick={() => setSel({ ...nou(oferte, set), id: id(), creat: Date.now() })}>Ofertă nouă</button>
      </div>
      {oferte.length > 0 && <label style={S.lab}>Arată<select value={filtru} onChange={e => setFiltru(e.target.value)} style={S.inp}><option value="toate">Toate ({oferte.length})</option>{Object.entries(STARI).map(([k, l]) => <option key={k} value={k}>{l} ({oferte.filter(o => o.stare === k).length})</option>)}</select></label>}
      {!oferte.length && <div style={S.card}><b>Nicio ofertă încă</b><p style={{ ...S.mic, margin: '6px 0 0' }}>Completează întâi tarifele pe m², ca prețurile să apară singure în ofertele noi.</p></div>}
      {v.map(o => <button key={o.id} onClick={() => setSel(o)} style={{ ...S.card, display: 'block', width: '100%', textAlign: 'left', color: T.text, cursor: 'pointer', fontFamily: 'inherit' }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 16, fontWeight: 700 }}><span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{o.beneficiar || 'Fără beneficiar'}</span><span style={{ flex: 'none' }}>{eur(total(o))}</span></span>
        <span style={{ display: 'block', fontSize: 14, color: T.textMd, margin: '3px 0 6px' }}>{[o.proiect, o.amplasament].filter(Boolean).join(', ') || 'Fără proiect'}</span>
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, ...S.mic }}><span>{o.nr}, {zi(o.data)}</span><b style={{ color: expirata(o) ? T.amber : culoare(T, o.stare) }}>{expirata(o) ? 'Trimisă, expirată' : STARI[o.stare]}</b></span>
      </button>)}
      {oferte.length > 0 && !v.length && <p style={S.mic}>Nicio ofertă în această stare.</p>}
    </div>)
}

function Linie({ l, i, o, S, T, pune, sterge }) {
  const [det, setDet] = useState(!l.s)
  return (
    <div style={{ borderTop: `1px solid ${T.border}`, padding: '12px 0' }}>
      <button aria-expanded={det} onClick={() => setDet(!det)} style={{ display: 'flex', gap: 10, width: '100%', minHeight: 44, alignItems: 'center', background: 'none', border: 0, padding: 0, color: T.text, fontFamily: 'inherit', fontSize: 15, textAlign: 'left', cursor: 'pointer' }}>
        <b style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{l.s || 'Serviciu nou'}</b><span style={{ ...S.mic, color: T.accent }}>{det ? 'Închide' : 'Detalii'}</span>
        <b style={{ flex: 'none', minWidth: 74, textAlign: 'right', color: l.mod === 'normal' ? T.text : T.green }}>{l.mod === 'gratuit' ? 'Gratuit' : eur(valoare(l, o))}</b></button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
        <label style={S.lab}>Cantitate{l.um ? ` (${l.um})` : ''}<input inputMode="decimal" aria-label={`Cantitate ${l.s}`} disabled={l.auto} value={l.auto ? (o.sup || '') : l.cant} placeholder="0" onChange={e => pune(i, { cant: e.target.value })} style={{ ...S.inp, opacity: l.auto ? 0.7 : 1 }} /></label>
        <label style={S.lab}>Preț unitar (€)<input inputMode="decimal" aria-label={`Preț ${l.s}`} value={l.pret} placeholder="0" onChange={e => pune(i, { pret: e.target.value })} style={S.inp} /></label></div>
      {det && <>
        <label style={S.lab}>Serviciu<input value={l.s} onChange={e => pune(i, { s: e.target.value })} style={S.inp} /></label>
        <label style={S.lab}>Descriere<textarea rows={2} value={l.d} onChange={e => pune(i, { d: e.target.value })} style={{ ...S.inp, resize: 'vertical' }} /></label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={S.lab}>Unitate<input value={l.um} onChange={e => pune(i, { um: e.target.value })} style={S.inp} /></label>
          <label style={S.lab}>Tarif<select aria-label={`Mod ${l.s}`} value={l.mod} onChange={e => pune(i, { mod: e.target.value })} style={S.inp}>{Object.entries(MODURI).map(([k, x]) => <option key={k} value={k}>{x}</option>)}</select></label></div>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 14 }}><input type="checkbox" checked={!!l.auto} onChange={e => pune(i, { auto: e.target.checked, ...(e.target.checked ? { um: 'm²' } : { cant: o.sup || '' }) })} style={{ width: 20, height: 20 }} />Cantitatea este suprafața proiectului</label>
        <button onClick={sterge} style={S.btn()}>Șterge serviciul</button></>}
    </div>)
}

function Editor({ user, T, S, set, oferte, init, onBack, onCopie, onProiect, onDeschideProiect, toast }) {
  const [o, setO] = useState(init), [stare, setStare] = useState(''), [vedere, setVedere] = useState('date'), [trimite, setTrimite] = useState(false), [conv, setConv] = useState(false)
  const ultim = useRef(o), timer = useRef(null), salvata = useRef(oferte.some(x => x.id === o.id))
  const scrie = () => { clearTimeout(timer.current); timer.current = null; salvata.current = true; return salveazaOferta(user.uid, ultim.current).then(() => { if (!timer.current) setStare('Salvat'); return true }, () => { setStare('Nu s-a salvat. Verifică conexiunea'); return false }) }
  const pune = d => { ultim.current = { ...ultim.current, ...d }; setO(ultim.current); setStare('Se salvează…'); clearTimeout(timer.current); timer.current = setTimeout(scrie, 800) }
  useEffect(() => { const g = () => { if (timer.current) scrie() }; window.addEventListener('pagehide', g); return () => { window.removeEventListener('pagehide', g); g() } }, [])
  const linie = (i, d) => pune({ linii: ultim.current.linii.map((l, j) => j === i ? { ...l, ...d } : l) })
  const cp = (id, l, x = {}) => <label style={S.lab}>{l}<input {...x} value={o[id] || ''} onChange={e => pune({ [id]: e.target.value })} style={S.inp} /></label>
  const pb = probleme(o, oferte), areTarife = set.tarife && (tarif(set.tarife, 'dtac') || tarif(set.tarife, 'pt'))
  const veche = o.token && o.amprenta !== amprenta(o)
  const sterge = async () => { if (!window.confirm(`Ștergi oferta ${o.nr}? ${o.token ? 'Linkul trimis clientului nu va mai funcționa.' : ''}`)) return; clearTimeout(timer.current); timer.current = null; try { await stergeOferta(user.uid, ultim.current); toast('Ofertă ștearsă'); onBack() } catch { toast('Oferta nu s-a șters. Încearcă din nou') } }

  return (
    <div style={{ color: T.text, maxWidth: 900 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        <button style={S.btn()} onClick={onBack}>Toate ofertele</button><div style={{ flex: '1 1 110px' }}><b style={{ fontSize: 16 }}>{o.nr}</b><div role="status" style={S.mic}>{stare}</div></div>
        <button style={S.btn(true)} onClick={() => setTrimite(true)}>Trimite oferta</button></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>{[['date', 'Completare'], ['foaie', 'Cum arată']].map(([k, l]) => <button key={k} aria-pressed={vedere === k} onClick={() => setVedere(k)} style={{ ...S.btn(), ...(vedere === k ? { border: `1px solid ${T.accent}`, color: T.accent } : {}) }}>{l}</button>)}</div>
      {veche && <p style={{ ...S.card, borderColor: T.amber, fontSize: 14 }}>Ai modificat oferta după ce ai trimis-o. Clientul vede încă varianta veche, până apeși din nou „Trimite oferta”.</p>}

      {vedere === 'foaie' ? <div style={{ borderRadius: 6, overflow: 'hidden' }}><Foaie o={publica(o)} /></div> : <>
        <section style={S.card}><h3 style={S.h3}>Client și proiect</h3><div style={S.grid}>{cp('beneficiar', 'Beneficiar')}{cp('proiect', 'Proiect')}{cp('amplasament', 'Amplasament')}{cp('sup', 'Suprafață desfășurată (m²)', { inputMode: 'decimal' })}{cp('tel', 'Telefon client (opțional)', { type: 'tel' })}{cp('email', 'Email client (opțional)', { type: 'email' })}</div><div style={S.mic}>Telefonul și emailul te ajută la trimitere. Nu apar în ofertă.</div></section>
        <section style={S.card}><h3 style={S.h3}>Servicii</h3><p style={{ ...S.mic, margin: '0 0 10px' }}>Serviciile cu cantitatea 0 nu apar la client.</p>
          {o.linii.map((l, i) => <Linie key={i} {...{ l, i, o, S, T }} pune={linie} sterge={() => pune({ linii: ultim.current.linii.filter((_, j) => j !== i) })} />)}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderTop: `1px solid ${T.border}`, paddingTop: 12 }}><button style={S.btn()} onClick={() => pune({ linii: [...ultim.current.linii, { s: '', d: '', um: 'buc', cant: '1', pret: '', auto: false, mod: 'normal', faza: '' }] })}>Adaugă serviciu</button>
            {areTarife > 0 && <button style={S.btn()} onClick={() => { pune({ linii: cuTarife(ultim.current.linii, set.tarife) }); toast('Tarifele curente au fost aplicate') }}>Aplică tarifele curente</button>}</div></section>
        <div style={{ ...S.card, display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{eur(total(o))}</span></div>
        <section style={S.card}><h3 style={S.h3}>Ofertă</h3><div style={S.grid}>{cp('nr', 'Număr')}{cp('data', 'Data', { type: 'date' })}{cp('zile', 'Valabilitate (zile)', { inputMode: 'numeric' })}
          <label style={S.lab}>Mențiune TVA<select value={o.tva || ''} onChange={e => pune({ tva: e.target.value })} style={S.inp}>{TVA.map(x => <option key={x} value={x}>{x || 'Fără mențiune'}</option>)}</select></label></div></section>
        <section style={S.card}><h3 style={S.h3}>Text sub total</h3><Texte {...{ S, T }} bonus={o.bonus || ''} nota={o.nota || ''} pune={pune} /></section></>}
      <section style={{ ...S.card, marginTop: 12 }}>
        <label style={S.lab}>Starea ofertei<select value={o.stare} onChange={e => pune({ stare: e.target.value })} style={{ ...S.inp, color: culoare(T, o.stare) }}>{Object.entries(STARI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {o.stare === 'acceptata' && (o.proiectId ? <button style={S.btn(true)} onClick={() => onDeschideProiect(o.proiectId)}>Deschide proiectul</button> : <button style={S.btn(true)} onClick={() => setConv(true)}>Transformă în proiect</button>)}
          <button style={S.btn()} onClick={() => onCopie(ultim.current)}>Copiază ca ofertă nouă</button>
          {salvata.current && <button style={{ ...S.btn(), color: T.red }} onClick={sterge}>Șterge oferta</button>}</div></section>
      {trimite && <Trimite {...{ user, T, S, o, pb, pune, scrie }} onClose={() => setTrimite(false)} />}
      {conv && <Converteste {...{ T, S, o }} onClose={() => setConv(false)} onGata={async d => { const id = await onProiect(d); pune({ proiectId: id }); await scrie(); setConv(false); toast('Proiect creat'); onDeschideProiect(id) }} />}
    </div>)
}

// Bonusul și nota de sub total: se modifică sau se scot separat. Câmpul gol nu apare la client.
function Texte({ S, T, bonus, nota, pune }) {
  const rand = (k, l, v, implicit, x) => <div style={{ marginBottom: 14 }}>
    <label style={{ ...S.lab, marginBottom: 6 }}>{l}<textarea aria-label={l} rows={3} value={v} placeholder="Gol: nu apare în ofertă" onChange={e => pune({ [k]: e.target.value })} style={{ ...S.inp, resize: 'vertical' }} /></label>
    {v ? <button style={{ ...S.btn(), color: T.red }} onClick={() => pune({ [k]: '' })}>Șterge {x}</button> : <button style={S.btn()} onClick={() => pune({ [k]: implicit })}>Pune textul standard</button>}</div>
  return <>{rand('bonus', 'Bonus', bonus, BONUS, 'bonusul')}{rand('nota', 'Notă', nota, NOTA, 'nota')}</>
}

const Fereastra = ({ T, titlu, onClose, children }) => {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])
  return <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 250, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
    <div role="dialog" aria-modal="true" aria-label={titlu} onClick={e => e.stopPropagation()} style={{ background: T.panel, color: T.text, width: '100%', maxWidth: 480, maxHeight: '92%', overflowY: 'auto', boxSizing: 'border-box', borderRadius: '14px 14px 0 0', padding: '18px 18px calc(18px + env(safe-area-inset-bottom))' }}>
      <h2 style={{ fontSize: 18, margin: '0 0 12px' }}>{titlu}</h2>{children}</div></div>
}

function Trimite({ user, T, S, o, pb, pune, scrie, onClose }) {
  const [url, setUrl] = useState(''), [pdf, setPdf] = useState(null), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [run, setRun] = useState(0)
  // Linkul și PDF-ul se pregătesc înainte, ca telefonul să deschidă imediat fereastra de trimitere
  useEffect(() => {
    if (pb.length) return
    let viu = true; setErr('')
    const token = o.token || codLink(), p = publica(o)
    publicaLink(user.uid, token, o).then(async () => { pune({ token, amprenta: amprenta(o) }); await scrie(); if (viu) setUrl(`${window.location.origin}/o/${token}`) }, () => viu && setErr('Linkul nu s-a putut crea. Verifică conexiunea.'))
    import('./pdf.js').then(m => m.facePdf(p)).then(f => viu && setPdf(f), e => { console.error('pdf:', e); viu && setMsg('PDF-ul nu a putut fi creat. Poți trimite linkul.') })
    return () => { viu = false }
  }, [run])
  const trimisa = () => { if (o.stare === 'ciorna') pune({ stare: 'trimisa', trimis: Date.now() }) }
  const text = `Bună ziua, vă trimit oferta ${o.nr} pentru ${o.proiect}: ${url}`
  let tel = String(o.tel || '').replace(/\D/g, ''); if (tel.startsWith('00')) tel = tel.slice(2); else if (tel.startsWith('0')) tel = '4' + tel
  const share = async d => { try { await navigator.share(d); trimisa(); setMsg('Trimis') } catch (e) { if (e?.name !== 'AbortError') setMsg('Telefonul nu a deschis fereastra de trimitere. Folosește altă variantă.') } }
  const copie = async () => { try { await navigator.clipboard.writeText(url); trimisa(); setMsg('Link copiat') } catch { setMsg('Browserul nu a permis copierea. Ține apăsat pe link și copiază-l.') } }
  const poatePdf = pdf && typeof navigator.canShare === 'function' && navigator.canShare({ files: [pdf] })
  const lat = p => ({ ...S.btn(p), width: '100%', minHeight: 48, marginBottom: 8, fontSize: 15 })
  return (
    <Fereastra T={T} titlu="Trimite oferta" onClose={onClose}>
      {pb.length > 0 ? <><p style={{ fontSize: 14, margin: '0 0 8px' }}>Înainte de trimitere, corectează:</p><ul style={{ margin: '0 0 16px', paddingLeft: 20, fontSize: 15, lineHeight: 1.5 }}>{pb.map(x => <li key={x}>{x}</li>)}</ul></>
        : err ? <><p role="alert" style={{ color: T.red, fontSize: 14 }}>{err}</p><button style={lat(true)} onClick={() => setRun(run + 1)}>Încearcă din nou</button></>
        : !url ? <p style={{ fontSize: 14 }}>Pregătesc linkul…</p> : <>
          <p style={{ fontSize: 14, color: T.textMd, margin: '0 0 12px' }}>{o.beneficiar}, {eur(total(o))}</p>
          {typeof navigator.share === 'function' && <button style={lat(true)} onClick={() => share({ title: `Oferta ${o.nr}`, text: `Bună ziua, vă trimit oferta ${o.nr} pentru ${o.proiect}:`, url })}>Trimite linkul</button>}
          <a style={lat(typeof navigator.share !== 'function')} target="_blank" rel="noreferrer" onClick={trimisa} href={`https://wa.me/${tel}?text=${encodeURIComponent(text)}`}>WhatsApp{tel ? ` la ${o.tel}` : ''}</a>
          <a style={lat()} onClick={trimisa} href={`mailto:${encodeURIComponent(o.email || '')}?subject=${encodeURIComponent(`Oferta ${o.nr} – ${o.proiect}`)}&body=${encodeURIComponent(text)}`}>Email</a>
          <button style={lat()} disabled={!pdf} onClick={() => poatePdf ? share({ files: [pdf], title: pdf.name }) : import('./pdf.js').then(m => { m.descarca(pdf); setMsg('PDF descărcat') })}>{!pdf ? 'Pregătesc PDF-ul…' : poatePdf ? 'Trimite PDF' : 'Descarcă PDF'}</button>
          <button style={lat()} onClick={copie}>Copiază linkul</button>
          <a href={url} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: 13, color: T.accent, overflowWrap: 'anywhere', padding: '6px 0 12px' }}>{url}</a>
          <button style={{ ...lat(), color: T.red }} onClick={async () => { if (!window.confirm('Dezactivezi linkul? Clientul nu va mai putea deschide oferta.')) return; try { await stergeLink(o.token); pune({ token: null, amprenta: null }); await scrie(); onClose() } catch { setMsg('Linkul nu s-a putut dezactiva') } }}>Dezactivează linkul</button></>}
      <div role="status" style={{ fontSize: 14, minHeight: 20, marginBottom: 6 }}>{msg}</div>
      <button style={lat()} onClick={onClose}>Închide</button>
    </Fereastra>)
}

function Converteste({ T, S, o, onClose, onGata }) {
  const [tip, setTip] = useState('arhitectura'), [curs, setCurs] = useState(''), [start, setStart] = useState(azi()), [err, setErr] = useState(''), [run, setRun] = useState(false)
  const lei = Math.round(total(o) * suma(curs) * 100) / 100
  const gata = async () => { setRun(true); setErr(''); try { await onGata({ type: tip, name: o.proiect.trim(), client: o.beneficiar.trim(), location: (o.amplasament || '').trim(), startDate: start || azi(), contract: { valoare: lei ? String(lei).replace('.', ',') : '', obs: `Oferta ${o.nr} din ${zi(o.data)}, total ${eur(total(o))}${lei ? `, curs ${curs} lei/€` : ''}` } }) } catch { setErr('Proiectul nu s-a creat. Încearcă din nou.'); setRun(false) } }
  return (
    <Fereastra T={T} titlu="Transformă în proiect" onClose={onClose}>
      <p style={{ fontSize: 14, color: T.textMd, margin: '0 0 14px' }}>{o.proiect}, {o.beneficiar}. Oferta se trece și în fila Contract.</p>
      <label style={S.lab}>Tipul proiectului<select value={tip} onChange={e => setTip(e.target.value)} style={S.inp}><option value="arhitectura">Arhitectură</option><option value="urbanism">Urbanism</option><option value="design">Design interior</option></select></label>
      <label style={S.lab}>Data de început<input type="date" value={start} onChange={e => setStart(e.target.value)} style={S.inp} /></label>
      <label style={S.lab}>Curs lei/€ (opțional)<input inputMode="decimal" value={curs} onChange={e => setCurs(e.target.value)} style={S.inp} /></label>
      <p style={{ fontSize: 14, margin: '0 0 14px' }}>{lei ? `Valoarea contractului: ${lei.toLocaleString('ro-RO')} RON` : `Fără curs, suma de ${eur(total(o))} apare doar la observații.`}</p>
      <div role="alert" style={{ color: T.red, fontSize: 14 }}>{err}</div>
      <div style={{ display: 'flex', gap: 8 }}><button style={{ ...S.btn(), flex: 1 }} onClick={onClose}>Anulează</button><button disabled={run} style={{ ...S.btn(true), flex: 1 }} onClick={gata}>Creează proiectul</button></div>
    </Fereastra>)
}

function Tarife({ user, T, S, set, onBack }) {
  const [t, setT] = useState(set.tarife || {}), [tva, setTva] = useState(set.tva || ''), [linii, setLinii] = useState(arr(set.linii).length ? arr(set.linii) : nou([], null).linii), [msg, setMsg] = useState(''), [tx, setTx] = useState({ bonus: set.bonus ?? BONUS, nota: set.nota ?? NOTA })
  const salveaza = () => salveazaSetari(user.uid, { tarife: t, tva, linii, ...tx }).then(() => setMsg('Salvat. Se aplică la ofertele noi.'), () => setMsg('Nu s-a salvat. Verifică conexiunea'))
  const pl = (i, d) => { setMsg(''); setLinii(linii.map((l, j) => j === i ? { ...l, ...d } : l)) }
  return (
    <div style={{ color: T.text, maxWidth: 900 }}>
      <button style={S.btn()} onClick={onBack}>Toate ofertele</button>
      <h2 style={{ fontSize: 18, margin: '16px 0 4px' }}>Tarife și texte</h2><p style={{ ...S.mic, margin: '0 0 14px' }}>Le vezi doar tu. Clientul primește numai prețul final pe serviciu.</p>
      <div style={{ ...S.grid, gap: 12 }}>{Object.entries(FAZE).map(([f, l]) => <section key={f} style={S.card}><h3 style={S.h3}>{l} (€/m²)</h3>{TARIFE.map(([k, n]) => <label key={k} style={S.lab}>{n}<input aria-label={`${l} ${n}`} inputMode="decimal" value={t[f + '_' + k] || ''} onChange={e => { setMsg(''); setT({ ...t, [f + '_' + k]: e.target.value }) }} style={S.inp} /></label>)}<b>Total {eur(tarif(t, f))}/m²</b></section>)}</div>
      <section style={S.card}><h3 style={S.h3}>Prețuri pentru celelalte servicii</h3>{linii.map((l, i) => l.faza ? null : <label key={i} style={S.lab}>{l.s} (€/{l.um}){l.mod === 'gratuit' ? ', oferit gratuit' : ''}<input inputMode="decimal" value={l.pret || ''} onChange={e => pl(i, { pret: e.target.value })} style={S.inp} /></label>)}
        <label style={S.lab}>Mențiune TVA implicită<select value={tva} onChange={e => { setMsg(''); setTva(e.target.value) }} style={S.inp}>{TVA.map(x => <option key={x} value={x}>{x || 'Fără mențiune'}</option>)}</select></label></section>
      <section style={S.card}><h3 style={S.h3}>Text sub total, la ofertele noi</h3><Texte {...{ S, T }} {...tx} pune={d => { setMsg(''); setTx({ ...tx, ...d }) }} /></section>
      <button style={S.btn(true)} onClick={salveaza}>Salvează</button><span role="status" style={{ ...S.mic, marginLeft: 10 }}>{msg}</span>
    </div>)
}
