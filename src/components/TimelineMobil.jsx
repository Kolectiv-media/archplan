import React from 'react'
const ms = d => new Date(d + 'T12:00:00').getTime(), zile = (a, b) => Math.round((ms(b) - ms(a)) / 864e5)
const zi = d => new Date(d + 'T12:00:00').toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: '2-digit' })
const nz = n => n === 1 ? 'o zi' : n % 100 > 0 && n % 100 < 20 ? `${n} zile` : `${n} de zile`

export default function TimelineMobil({ phases, azi, culori, T }) {
  const f = phases.filter(p => p.startDate && p.endDate)
  if (!f.length) return <div style={{ padding: 16, fontSize: 14, color: T.textMd }}>Fazele nu au încă date.</div>
  const a = f.reduce((m, p) => p.startDate < m ? p.startDate : m, f[0].startDate), z = f.reduce((m, p) => p.endDate > m ? p.endDate : m, f[0].endDate)
  const tot = Math.max(1, zile(a, z)), x = d => Math.min(100, Math.max(0, zile(a, d) / tot * 100)), inPlan = azi >= a && azi <= z
  return (
    <div style={{ padding: 16, color: T.text }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: T.textMd }}><span>{zi(a)}</span><span>{zi(z)}</span></div>
      <div style={{ fontSize: 13, color: T.textMd, margin: '4px 0 14px' }}>{inPlan ? <><span style={{ color: T.red, fontWeight: 700 }}>|</span> Azi, {zi(azi)}</> : azi > z ? `Termenul final a trecut de ${nz(zile(z, azi))}` : `Începe peste ${nz(zile(azi, a))}`}</div>
      {f.map(p => {
        const ok = p.status === 'approved', r = zile(azi, p.endDate), c = culori[p.group] || T.accent
        return <div key={p.phaseId} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', fontSize: 15 }}><span style={{ fontWeight: 600 }}>{p.name}</span><span style={{ flex: 'none', fontSize: 13, color: ok ? T.green : r < 0 ? T.red : r <= 7 ? T.amber : T.textMd }}>{ok ? 'Finalizat' : r < 0 ? `Întârziat ${nz(-r)}` : r === 0 ? 'Termen azi' : `Mai sunt ${nz(r)}`}</span></div>
          <div style={{ position: 'relative', height: 14, background: T.border, borderRadius: 4, margin: '6px 0 4px' }}>
            <div data-bara="" style={{ position: 'absolute', left: `${Math.min(98, x(p.startDate))}%`, width: `${Math.max(2, x(p.endDate) - x(p.startDate))}%`, top: 0, bottom: 0, boxSizing: 'border-box', borderRadius: 4, background: ok ? c : c + '55', border: `1px solid ${c}` }} />
            {inPlan && <div style={{ position: 'absolute', left: `${x(azi)}%`, top: -3, bottom: -3, width: 2, background: T.red }} />}
          </div>
          <div style={{ fontSize: 13, color: T.textMd }}>{zi(p.startDate)} – {zi(p.endDate)}</div>
        </div>
      })}
    </div>)
}
