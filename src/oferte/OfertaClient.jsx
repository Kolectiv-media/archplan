// Pagina pe care o vede clientul la /o/<cod>. Nu cere cont.
import React, { useState, useEffect } from 'react'
import Foaie from './Foaie.jsx'
import { citesteLink } from './baza.js'
import { azi, zi } from './calcul.js'
import { BIROU } from './birou.js'

export default function OfertaClient() {
  const token = window.location.pathname.split('/')[2] || ''
  const [o, setO] = useState(undefined), [err, setErr] = useState(false), [msg, setMsg] = useState('')
  const incarca = () => { setErr(false); setO(undefined); /^oferta-[a-z0-9]{10,40}$/.test(token) ? citesteLink(token).then(setO, () => setErr(true)) : setO(null) }
  useEffect(incarca, [])
  useEffect(() => { document.title = o ? `Oferta ${o.nr} – ${BIROU.nume}` : BIROU.nume; const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove() }, [o])
  const pdf = async () => { setMsg('Pregătesc fișierul…'); try { const { facePdf, descarca } = await import('./pdf.js'); descarca(await facePdf(o)); setMsg('') } catch { setMsg('PDF-ul nu a putut fi creat. Încearcă din nou.') } }
  const b = plin => ({ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '8px 16px', borderRadius: 6, border: '1px solid #a81a1a', background: plin ? '#a81a1a' : '#fff', color: plin ? '#fff' : '#a81a1a', font: '700 15px Arial,sans-serif', textDecoration: 'none', cursor: 'pointer' })
  const text = o && encodeURIComponent(`Bună ziua, vă scriu despre oferta ${o.nr} (${o.proiect}).`)
  return (
    <main style={{ position: 'fixed', inset: 0, overflowY: 'auto', background: '#eceae6', color: '#1a1a1a', padding: 'clamp(0px,3vw,32px) clamp(0px,3vw,24px)' }}>
      <div style={{ maxWidth: 860, margin: '0 auto', fontFamily: 'Arial,sans-serif' }}>
        {o === undefined && !err && <p style={{ padding: 24 }}>Se încarcă oferta…</p>}
        {err && <div style={{ padding: 24 }}><p>Oferta nu s-a putut încărca. Verificați conexiunea la internet.</p><button onClick={incarca} style={b(true)}>Reîncarcă</button></div>}
        {o === null && <div style={{ padding: 24 }}><h1 style={{ fontSize: 22 }}>Oferta nu mai este disponibilă</h1><p>Linkul a fost dezactivat sau este incomplet. Ne puteți scrie la <a href={'mailto:' + BIROU.email}>{BIROU.email}</a>.</p></div>}
        {o && <>
          {o.pana && o.pana < azi() && <p role="note" style={{ background: '#fff9e4', padding: '12px 16px', margin: 0 }}>Oferta a fost valabilă până la {zi(o.pana)}. Contactați-ne pentru o ofertă actualizată.</p>}
          <Foaie o={o} />
          <div className="nup" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 16, alignItems: 'center' }}>
            <button onClick={pdf} style={b(true)}>Descarcă PDF</button>
            <a style={b()} href={`https://wa.me/${BIROU.tel[0].replace(/\D/g, '')}?text=${text}`}>Răspunde pe WhatsApp</a>
            <a style={b()} href={`mailto:${BIROU.email}?subject=${encodeURIComponent('Oferta ' + o.nr)}&body=${text}`}>Răspunde pe email</a>
            <span role="status">{msg}</span>
          </div></>}
      </div>
    </main>)
}
