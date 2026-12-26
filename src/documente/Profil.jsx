// Instrumentul „Profile stradale”: listă de elemente → planșă la scară → PNG
import React, { useState, useMemo } from 'react'
import { ELEMENTE, STRATURI, NUME_STRAT, MODELE, profil, profilNou, cheieStrat, latime, nr } from './profil.js'
import { MASINI } from './masini.js'
import fontR from '../oferte/assets/Barlow-Regular.ttf?url'
import fontB from '../oferte/assets/Barlow-Bold.ttf?url'

const fata = (r, b) => `@font-face{font-family:ProfilB;src:url(${r})}@font-face{font-family:ProfilB;font-weight:700;src:url(${b})}`
const b64 = async u => { const r = await fetch(u); if (!r.ok) throw new Error('font ' + r.status); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return 'data:font/ttf;base64,' + btoa(s) }
// Scrie rezoluția în PNG, ca planșa să se tipărească la scară
function cuRezolutie(b, dpi) {
  const ppm = Math.round(dpi / .0254), c = new Uint8Array(21), v = new DataView(c.buffer); v.setUint32(0, 9); c.set([112, 72, 89, 115], 4); v.setUint32(8, ppm); v.setUint32(12, ppm); c[16] = 1
  let r = 0xffffffff; for (let i = 4; i < 17; i++) { r ^= c[i]; for (let k = 0; k < 8; k++) r = r & 1 ? r >>> 1 ^ 0xedb88320 : r >>> 1 } v.setUint32(17, (r ^ 0xffffffff) >>> 0)
  const o = new Uint8Array(b.length + 21); o.set(b.subarray(0, 33)); o.set(c, 33); o.set(b.subarray(33), 54); return o
}
export async function png(R, dpi = 280) {
  const [r, b] = await Promise.all([b64(fontR), b64(fontB)]), W = Math.round(R.foaie[0] / 25.4 * dpi), H = Math.round(R.foaie[1] / 25.4 * dpi)
  const svg = R.svg(fata(r, b)).replace(/width="\d+" height="\d+" font-family/, `width="${W}" height="${H}" font-family`), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')
    x.drawImage(im, 0, 0, W, H); await new Promise(q => setTimeout(q, 250)); x.drawImage(im, 0, 0, W, H) // Safari încarcă fontul inclus abia la a doua desenare
    const f = await new Promise((q, z) => c.toBlob(t => t ? q(t) : z(new Error('png gol')), 'image/png')); return new Blob([cuRezolutie(new Uint8Array(await f.arrayBuffer()), dpi)], { type: 'image/png' })
  } finally { URL.revokeObjectURL(url) }
}

export default function Profil({ P, schimba, stare, inapoi, T, inp, btn, card, mic }) {
  const [i, setI] = useState(0), [msg, setMsg] = useState(''), L = P.prof, D = L[Math.min(i, L.length - 1)], j = Math.min(i, L.length - 1)
  const pune = f => { setMsg(''); schimba(n => f(n.prof[j])) }, R = useMemo(() => D && profil(D), [D])
  const adauga = () => { schimba(n => { n.prof.push(profilNou(n.prof.length + 1)) }); setI(L.length) }
  const cap = <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}><button onClick={inapoi} style={btn()}>Toate memoriile</button><div style={{ flex: '1 1 200px' }}><div style={{ fontSize: 17, fontWeight: 700 }}>Profile stradale</div><div role="status" style={mic}>{stare}</div></div></div>
  if (!D) return <div style={{ padding: 16, maxWidth: 900, color: T.text }}>{cap}<p style={{ fontSize: 15 }}>Alcătuiești strada din elemente, de la stânga la dreapta, și descarci profilul cotat, la scară, ca imagine PNG sau desen DWG.</p><button onClick={adauga} style={btn(true)}>Creează un profil</button></div>
  const rand = (id, l, x, h) => <div key={id} style={{ marginBottom: 14 }}><label htmlFor={id} style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 5 }}>{l}</label>{x}{h && <div style={{ ...mic, marginTop: 4 }}>{h}</div>}</div>
  const camp = (k, l, o = {}) => rand('ps-' + k, l, <input id={'ps-' + k} inputMode={o.nr ? 'decimal' : undefined} value={D[k]} placeholder={o.p} onChange={e => pune(p => { p[k] = e.target.value })} style={inp} />, o.h)
  const sel = (k, l, o) => rand('ps-' + k, l, <select id={'ps-' + k} value={D[k]} onChange={e => pune(p => { p[k] = e.target.value })} style={inp}>{o.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>)
  const bifa = (k, l) => <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 15 }}><input id={'ps-' + k} type="checkbox" checked={D[k] !== false} onChange={e => pune(p => { p[k] = e.target.checked })} style={{ width: 22, height: 22, flex: 'none' }} />{l}</label>
  const sub = t => <h4 style={{ fontSize: 15, margin: '22px 0 12px', paddingBottom: 6, borderBottom: `1px solid ${T.border}` }}>{t}</h4>, grila = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', columnGap: 12 }
  const mic2 = { ...btn(), padding: 0, width: 44, flex: 'none' }, chei = [...new Set(D.el.map(e => cheieStrat(e.t)))].filter(k => NUME_STRAT[k]), gresite = D.el.filter(e => !(nr(e.w) > 0)).length
  const pc = D.el.findIndex(e => ELEMENTE[e.t].car), uc = D.el.map(e => !!ELEMENTE[e.t].car).lastIndexOf(true), intre = D.el.some((e, k) => k > pc && k < uc && pc >= 0 && !ELEMENTE[e.t].car)
  const model = m => { if (D.el.length && !window.confirm('Înlocuiești elementele acestui profil?')) return; pune(p => { p.el = MODELE[m].map(e => ({ ...e })) }) }
  const descarca = async tip => {
    setMsg(tip === 'dwg' ? 'Pregătesc desenul DWG…' : 'Pregătesc imaginea…'); await new Promise(q => setTimeout(q, 30))
    try { const b = tip === 'dwg' ? (await import('./dwg.js')).dwg(R) : await png(R), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = [P.v.nr, 'Profil transversal', D.strada || D.nume].filter(Boolean).join(' - ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .-]/g, ' ') + '.' + tip; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); setMsg(tip === 'dwg' ? 'Desen DWG descărcat' : 'Imagine descărcată') }
    catch (e) { console.error(tip + ':', e); setMsg('Fișierul nu a putut fi creat. Încearcă din nou') }
  }
  return (
    <div style={{ padding: 16, maxWidth: 900, color: T.text }}><style>{fata(fontR, fontB)}</style>{cap}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>{L.map((p, k) => <button key={k} aria-pressed={k === j} onClick={() => { setI(k); setMsg('') }} style={btn(k === j)}>{p.strada || p.nume}</button>)}<button onClick={adauga} style={btn()}>Adaugă profil</button></div>
      {R ? <div role="img" aria-label="Previzualizarea profilului" style={{ background: '#fff', borderRadius: 4, overflow: 'hidden', lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: R.svg('').replace(/width="\d+" height="\d+" font-family/, 'width="100%" style="display:block;height:auto" font-family') }} /> : <div style={{ ...card, ...mic }}>Adaugă cel puțin un element cu lățime.</div>}
      {R && <><div style={{ fontSize: 15, margin: '10px 0' }}><b>{latime(D).toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m</b> în total, scara 1:{R.scara}, foaie {R.foaie[0] > 400 ? 'A3' : 'A4'}</div>
        {!R.incape && <p style={{ fontSize: 14, color: T.amber }}>La scara aleasă desenul nu încape bine pe foaie. Alege o scară mai mică sau „Automată”.</p>}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><button onClick={() => descarca('png')} style={btn(true)}>Descarcă PNG</button><button onClick={() => descarca('dwg')} style={btn(true)}>Descarcă DWG</button><span role="status" style={mic}>{msg}</span></div><div style={{ ...mic, marginTop: 6 }}>Fișierul DWG este desenat în metri, cu originea în axul străzii și layere separate.</div></>}

      {sub('Elementele, de la stânga la dreapta')}
      {gresite > 0 && <p style={{ fontSize: 14, color: T.amber, margin: '0 0 10px' }}>{gresite === 1 ? 'Un element nu are' : `${gresite} elemente nu au`} lățime și nu apare în desen.</p>}
      {intre && <p style={{ fontSize: 14, color: T.amber, margin: '0 0 10px' }}>Între benzi și parcări se desenează corect doar „Zonă mediană”. Mută celelalte elemente pe margini.</p>}
      {D.el.map((e, k) => { const muta = d => pune(p => { const [q] = p.el.splice(k, 1); p.el.splice(k + d, 0, q) }); return (
        <div key={k} style={{ ...card, marginBottom: 8, padding: 10 }}><div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 92px', gap: 8 }}>
          <select aria-label={`Elementul ${k + 1}`} id={`pe-${k}-t`} value={e.t} onChange={q => pune(p => { const a = p.el[k], v = ELEMENTE[a.t].w; a.t = q.target.value; if (!a.w || a.w === v) a.w = ELEMENTE[a.t].w })} style={inp}>{Object.entries(ELEMENTE).map(([v, x]) => <option key={v} value={v}>{x.l}</option>)}</select>
          <input aria-label={`Lățimea elementului ${k + 1}, în metri`} id={`pe-${k}-w`} inputMode="decimal" placeholder="metri" value={e.w} onChange={q => pune(p => { p.el[k].w = q.target.value })} style={inp} /></div>
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><input aria-label={`Alt nume pentru elementul ${k + 1}`} placeholder="Alt nume (opțional)" value={e.n} onChange={q => pune(p => { p.el[k].n = q.target.value })} style={{ ...inp, flex: 1, minWidth: 0 }} />
            <button aria-label="Mută spre stânga" disabled={!k} onClick={() => muta(-1)} style={{ ...mic2, opacity: k ? 1 : .4 }}>↑</button><button aria-label="Mută spre dreapta" disabled={k === D.el.length - 1} onClick={() => muta(1)} style={{ ...mic2, opacity: k < D.el.length - 1 ? 1 : .4 }}>↓</button><button aria-label="Șterge elementul" onClick={() => pune(p => { p.el.splice(k, 1) })} style={mic2}>×</button></div>
          {['banda', 'parcare'].includes(e.t) && D.siluete !== false && <select aria-label={`Mașina din elementul ${k + 1}`} id={`pe-${k}-v`} value={e.v || ''} onChange={q => pune(p => { p.el[k].v = q.target.value })} style={{ ...inp, marginTop: 8 }}><option value="">Mașină: aleasă automat</option>{Object.entries(MASINI).map(([v, l]) => <option key={v} value={v}>Mașină: {l.toLowerCase().replace('suv', 'SUV')}</option>)}<option value="fara">Fără mașină</option></select>}</div>) })}
      <button onClick={() => pune(p => { p.el.push({ t: 'trotuar', w: ELEMENTE.trotuar.w, n: '' }) })} style={btn()}>Adaugă element</button>
      <div style={{ ...mic, margin: '16px 0 6px' }}>Pornește de la un model:</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{Object.keys(MODELE).map(m => <button key={m} onClick={() => model(m)} style={btn()}>{m}</button>)}</div>

      {sub('Titlu, sensuri și pante')}
      <div style={grila}>{camp('strada', 'Strada sau tronsonul')}{sel('scara', 'Scara', [['auto', 'Automată'], ['1:50', '1:50'], ['1:100', '1:100'], ['1:200', '1:200']])}{camp('st', 'Benzile din stânga merg spre')}{camp('dr', 'Benzile din dreapta merg spre')}{camp('panta', 'Panta carosabilului (%)', { nr: 1 })}{camp('pt', 'Panta trotuarului și a pistei (%)', { nr: 1 })}{sel('stalpi', 'Stâlpi de iluminat', [['ambele', 'Pe ambele părți'], ['stânga', 'În stânga'], ['dreapta', 'În dreapta'], ['fără', 'Fără']])}</div>
      {bifa('ax', 'Cote până la axul străzii')}{bifa('siluete', 'Oameni, mașini și copaci')}{bifa('bord', 'Explicații pentru borduri')}

      {sub('Straturi')}
      <p style={{ ...mic, margin: '0 0 12px' }}>Câte unul pe rând, de sus în jos: material | grosime în cm. Cele propuse sunt orientative, înlocuiește-le cu cele din proiectul de drum.</p>
      {chei.map(k => rand('pl-' + k, NUME_STRAT[k], <><textarea id={'pl-' + k} rows={Math.max(2, String(D.str[k] ?? STRATURI[k]).split('\n').length)} value={D.str[k] ?? STRATURI[k]} onChange={e => pune(p => { p.str = { ...p.str, [k]: e.target.value } })} style={{ ...inp, resize: 'vertical' }} />{D.str[k] !== undefined && D.str[k] !== STRATURI[k] && <button onClick={() => pune(p => { delete p.str[k] })} style={{ ...btn(), marginTop: 6 }}>Revino la cele propuse</button>}</>))}
      {rand('ps-nota', 'Notă pe planșă', <textarea id="ps-nota" rows={2} value={D.nota} onChange={e => pune(p => { p.nota = e.target.value })} style={{ ...inp, resize: 'vertical' }} />)}
      <button onClick={() => { if (window.confirm(`Ștergi „${D.strada || D.nume}”?`)) { schimba(n => { n.prof.splice(j, 1) }); setI(0) } }} style={btn()}>Șterge profilul</button>
    </div>)
}
