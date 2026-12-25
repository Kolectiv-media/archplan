import React, { useState, useEffect, useRef } from 'react'
import { citestePin, verificaPin, punePin } from '../lib/pin.js'

// mod: 'intra' cere codul (sau alegerea lui, prima dată); 'schimba' cere codul vechi, apoi pe cel nou
export default function PinGate({ user, T, hint, mod = 'intra', onSuccess, onCancel }) {
  const [rec, setRec] = useState(undefined)
  const [pas, setPas] = useState('incarca')      // incarca | cere | nou | uitat
  const [a, setA] = useState(''), [b, setB] = useState('')
  const [err, setErr] = useState(''), [lucreaza, setLucreaza] = useState(false)
  const gresit = useRef(0), pauza = useRef(0)

  const citeste = () => {
    setErr(''); setPas('incarca')
    citestePin(user.uid).then(r => { setRec(r); setPas(r ? 'cere' : 'nou') }, () => setErr('Nu pot citi datele contului. Verifică conexiunea.'))
  }
  useEffect(citeste, [user.uid])

  const recent = () => Date.now() - new Date(user.metadata?.lastSignInTime || 0) < 600000
  const verifica = async () => {
    const r = Math.ceil((pauza.current - Date.now()) / 1000)
    if (r > 0) return setErr(`Prea multe încercări. Așteaptă ${r} secunde.`)
    setLucreaza(true)
    try {
      if (await verificaPin(rec, a)) { setErr(''); setA(''); if (mod === 'schimba') setPas('nou'); else onSuccess() }
      else { setA(''); if (++gresit.current % 5 === 0) pauza.current = Date.now() + 30000; setErr('Cod greșit') }
    } catch { setErr('Codul nu a putut fi verificat. Încearcă din nou.') }
    setLucreaza(false)
  }
  const salveaza = async () => {
    if (a.length < 4) return setErr('Codul trebuie să aibă cel puțin 4 cifre')
    if (/^(\d)\1+$/.test(a) || '01234567890'.includes(a)) return setErr('Codul e prea ușor de ghicit')
    if (a !== b) { setB(''); return setErr('Cele două coduri nu coincid') }
    setLucreaza(true)
    try { await punePin(user.uid, a); localStorage.removeItem('archplan_admin_pin'); onSuccess() }
    catch { setErr('Codul nu s-a salvat. Încearcă din nou.') }
    setLucreaza(false)
  }

  const inp = { width: '100%', boxSizing: 'border-box', background: T.bg, border: `1px solid ${err ? T.red : T.borderLt}`, borderRadius: 8, padding: '11px 14px', color: T.text, fontSize: 20, letterSpacing: 6, textAlign: 'center', fontFamily: 'inherit', marginTop: 5 }
  const btn = plin => ({ flex: 1, minHeight: 44, borderRadius: 8, border: `1px solid ${plin ? T.accent : T.border}`, background: plin ? T.accent : 'transparent', color: plin ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' })
  const camp = (id, l, v, set, enter, focus) => <label htmlFor={id} style={{ display: 'block', fontSize: 13, color: T.textMd, marginBottom: 12 }}>{l}<input id={id} autoFocus={focus} type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={v} onChange={e => { set(e.target.value.replace(/\D/g, '')); setErr('') }} onKeyDown={e => e.key === 'Enter' && !lucreaza && enter()} style={inp} /></label>
  const titlu = { incarca: 'Zonă protejată', cere: mod === 'schimba' ? 'Schimbă codul' : 'Zonă protejată', nou: rec ? 'Alege un cod nou' : 'Alege codul de acces', uitat: 'Ai uitat codul?' }[pas]

  return (
    <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: 16 }}>
      <div role="dialog" aria-modal="true" aria-label={titlu} onClick={e => e.stopPropagation()} style={{ background: T.panel, border: `1px solid ${T.borderLt}`, borderRadius: 14, padding: 22, width: '100%', maxWidth: 340, color: T.text }}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{titlu}</div>
        <div style={{ fontSize: 14, lineHeight: 1.45, color: T.textMd, marginBottom: 16 }}>
          {pas === 'cere' && (mod === 'schimba' ? 'Scrie codul actual.' : hint || 'Scrie codul pentru Contract și Financiar.')}
          {pas === 'nou' && 'Între 4 și 8 cifre. Îl folosești la Contract și Financiar, pe telefon și pe calculator.'}
          {pas === 'incarca' && !err && 'Se încarcă…'}
          {pas === 'uitat' && (recent() ? 'Te-ai autentificat de curând, deci poți alege un cod nou.' : 'Deconectează-te, intră din nou în cont și revino aici în cel mult 10 minute. Vei putea alege alt cod. Înainte, asigură-te că știi parola contului.')}
        </div>
        {pas === 'cere' && camp('pin-a', 'Cod', a, setA, verifica, true)}
        {pas === 'nou' && <>{camp('pin-a', 'Cod nou', a, setA, salveaza, true)}{camp('pin-b', 'Repetă codul', b, setB, salveaza)}</>}
        <div role="alert" style={{ fontSize: 13, color: T.red, marginBottom: err ? 12 : 0 }}>{err}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={pas === 'uitat' ? () => setPas('cere') : onCancel} style={btn()}>{pas === 'uitat' ? 'Înapoi' : 'Anulează'}</button>
          {pas === 'incarca' && err && <button onClick={citeste} style={btn(true)}>Reîncearcă</button>}
          {pas === 'cere' && <button disabled={lucreaza || !a} onClick={verifica} style={btn(true)}>Deschide</button>}
          {pas === 'nou' && <button disabled={lucreaza} onClick={salveaza} style={btn(true)}>Salvează codul</button>}
          {pas === 'uitat' && recent() && <button onClick={() => { setErr(''); setA(''); setB(''); setPas('nou') }} style={btn(true)}>Alege cod nou</button>}
        </div>
        {pas === 'cere' && <button onClick={() => { setErr(''); setPas('uitat') }} style={{ width: '100%', minHeight: 44, marginTop: 6, background: 'none', border: 'none', color: T.accent, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>Am uitat codul</button>}
      </div>
    </div>)
}
