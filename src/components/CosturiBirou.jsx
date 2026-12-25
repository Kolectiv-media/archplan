import React, { useState, useEffect } from 'react'
import { useBirou, calculBirou, lista } from '../lib/birou.js'
import { suma, lei } from '../lib/bani.js'

const luna = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }

export default function CosturiBirou({ projects, T, onBack }) {
  const { incarcat, setat, birou, salveaza } = useBirou()
  const [b, setB] = useState(null), [msg, setMsg] = useState(''), [run, setRun] = useState(false)
  useEffect(() => { if (incarcat && !b) setB(birou) }, [incarcat])
  if (!b) return <p style={{ fontSize: 14, color: T.textMd }}>Se încarcă…</p>
  const c = calculBirou(b), pune = d => { setB({ ...b, ...d }); setMsg('') }, rand = (k, i, d) => pune({ [k]: b[k].map((x, j) => j === i ? { ...x, ...d } : x) })
  const card = { background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: 16, marginBottom: 14, minWidth: 0 }, mic = { fontSize: 13, color: T.textMd, lineHeight: 1.45 }
  const inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 11px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44, marginTop: 4 }, lab = { display: 'block', fontSize: 13, color: T.textMd, marginBottom: 12, minWidth: 0 }
  const btn = p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const cp = (k, l, h) => <label style={lab}>{l}<input inputMode="decimal" value={b[k] || ''} onChange={e => pune({ [k]: e.target.value })} style={inp} />{h && <span style={{ ...mic, display: 'block', marginTop: 4 }}>{h}</span>}</label>
  const tabel = (k, v, eN, eV, add) => <>{b[k].map((x, i) => <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 104px 44px', gap: 8, marginBottom: 8 }}>
    <input aria-label={`${eN} ${i + 1}`} value={x.n || ''} onChange={e => rand(k, i, { n: e.target.value })} style={{ ...inp, marginTop: 0 }} /><input aria-label={`${eV} ${x.n}`} inputMode="decimal" placeholder={eV} value={x[v] || ''} onChange={e => rand(k, i, { [v]: e.target.value })} style={{ ...inp, marginTop: 0, textAlign: 'right' }} /><button aria-label={`Șterge ${x.n}`} onClick={() => pune({ [k]: b[k].filter((_, j) => j !== i) })} style={{ ...btn(), padding: 0 }}>×</button></div>)}
    <button onClick={() => pune({ [k]: [...b[k], { n: '', [v]: '' }] })} style={btn()}>{add}</button></>
  const ore = projects.flatMap(p => lista(p.cheltuieli)).filter(x => x.tip === 'ore' && (x.data || '').startsWith(luna())), hLuna = ore.reduce((t, x) => t + suma(x.ore), 0), acoperit = ore.reduce((t, x) => t + suma(x.suma), 0)
  return (
    <div style={{ color: T.text, maxWidth: 900 }}>
      <button style={btn()} onClick={onBack}>Situație financiară</button>
      <h2 style={{ fontSize: 18, margin: '16px 0 12px' }}>Costurile biroului</h2>
      <section style={card}><div style={mic}>O oră de lucru te costă</div><div data-tarif="" style={{ fontSize: 32, fontWeight: 800, margin: '2px 0 6px' }}>{lei(c.tarif)}</div>
        <div style={mic}>{lei(c.total)} pe lună, împărțit la {c.ore || 0} ore lucrate pe proiecte.</div>
        {setat && c.total > 0 && <div style={{ ...mic, borderTop: `1px solid ${T.border}`, marginTop: 10, paddingTop: 10 }}>Luna aceasta ai notat {hLuna.toLocaleString('ro-RO')} ore pe proiecte, care acoperă {lei(acoperit)} din {lei(c.total)}.</div>}</section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '0 14px', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}><section style={card}><h3 style={{ fontSize: 16, margin: '0 0 12px' }}>Pe lună</h3>{cp('salariu', 'Salariul tău (lei)', 'Costul total: salariul brut plus 2,25 % (CAM), nu suma primită în mână.')}{cp('chirie', 'Chirie și utilități (lei)')}{cp('ore', 'Ore lucrate efectiv pe proiecte', 'O lună are cam 168 de ore. Scade ofertarea, drumurile și administrarea.')}
          <div style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 8px' }}>Alte costuri fixe</div>{tabel('alte', 'v', 'Cost', 'lei', 'Adaugă: software, internet, contabil')}</section></div>
        <div style={{ minWidth: 0 }}>
          <section style={card}><h3 style={{ fontSize: 16, margin: '0 0 8px' }}>Energie electrică</h3>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 14 }}><input type="checkbox" checked={!!b.energieInclusa} onChange={e => pune({ energieInclusa: e.target.checked })} style={{ width: 20, height: 20, flex: 'none' }} />Este deja inclusă în chirie și utilități</label>
            {!b.energieInclusa && <><p style={{ fontSize: 15, margin: '4px 0 12px' }}><b>{lei(c.energie)}</b> pe lună <span style={mic}>({c.kwhLuna.toLocaleString('ro-RO')} kWh)</span></p>
              <details><summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 600, color: T.accent, minHeight: 36 }}>Vezi calculul</summary><div style={{ marginTop: 8 }}>{tabel('aparate', 'w', 'Aparat', 'W', 'Adaugă aparat')}<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8, marginTop: 12 }}>{cp('oreZi', 'Ore pe zi')}{cp('zile', 'Zile pe lună')}{cp('kwh', 'lei/kWh')}</div><p style={{ ...mic, margin: 0 }}>Consumurile sunt orientative. Prețul pe kWh îl găsești pe factură.</p></div></details></>}</section>
          <section style={card}><h3 style={{ fontSize: 16, margin: '0 0 4px' }}>Print, cost pe pagină</h3><p style={{ ...mic, margin: '0 0 12px' }}>Estimat cu 10 % sub media centrelor de copiere. Pentru planșe color, valorile sunt la desene cu linii; o randare plină costă mult mai mult.</p>{tabel('print', 'pret', 'Format', 'lei', 'Adaugă format')}</section></div>
      </div>
      <button disabled={run} style={btn(true)} onClick={async () => { setRun(true); try { await salveaza(b); setMsg('Salvat. Se aplică la orele și printurile notate de acum înainte.') } catch { setMsg('Nu s-a salvat. Încearcă din nou') } setRun(false) }}>Salvează costurile</button><p role="status" style={{ ...mic, margin: '8px 0 0' }}>{msg}</p>
    </div>)
}
