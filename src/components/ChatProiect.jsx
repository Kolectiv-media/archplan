// Chatul proiectului și echipa, comune pentru telefon și calculator
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { listenMessages, sendMessage, deleteMessage, listenProjectMembers, removeProjectMember, inviteToProject, approveAccess } from '../lib/db.js'
import { sendMentionEmail, sendInvitationEmail } from '../lib/emailService.js'
import { CANALE, marcheazaCitit, necitite } from '../lib/citit.js'

const numeDin = (n, e) => n || (e || '').split('@')[0] || 'Utilizator'
const ora = d => d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
const ziua = d => { const a = new Date(), i = new Date(a); i.setDate(a.getDate() - 1); return d.toDateString() === a.toDateString() ? 'Astăzi' : d.toDateString() === i.toDateString() ? 'Ieri' : d.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }) }
const sigur = u => /^https?:\/\//i.test(u || '')
const Text = ({ s, c }) => String(s || '').split(/(https?:\/\/[^\s<]+)/g).map((x, i) => sigur(x) ? <a key={i} href={x} target="_blank" rel="noopener noreferrer" style={{ color: c, textDecoration: 'underline' }}>{x}</a> : x)

export function useEchipa(project, user) {
  const ownerUid = project._isCollab ? project.ownerUid : user.uid
  const [m, setM] = useState([])
  useEffect(() => { setM([]); return listenProjectMembers(ownerUid, project.id, setM) }, [ownerUid, project.id])
  const titular = project._isCollab ? { uid: ownerUid, email: project.ownerEmail, name: numeDin('', project.ownerEmail) } : { uid: user.uid, email: user.email, name: numeDin(user.displayName, user.email) }
  return { ownerUid, membri: m, toti: [{ ...titular, titular: true }, ...m] }
}

export function Echipa({ project, user, T, toast }) {
  const { membri, toti } = useEchipa(project, user)
  const [email, setEmail] = useState(''), [run, setRun] = useState(false), [gata, setGata] = useState(''), [err, setErr] = useState('')
  const btn = p => ({ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: `1px solid ${p ? T.accent : T.border}`, background: p ? T.accent : 'transparent', color: p ? '#fff' : T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' })
  const text = `Bună! Te-am invitat în proiectul „${project.name}” din ArchPlan. Intră pe ${window.location.origin} cu adresa ${gata} și acceptă invitația.`
  const invita = async () => {
    const e = email.trim().toLowerCase(); setErr(''); setGata('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return setErr('Adresa de email nu e corectă')
    if (toti.some(x => x.email?.toLowerCase() === e)) return setErr('Persoana este deja în echipă')
    setRun(true)
    try {
      await inviteToProject(user.uid, project.id, project.name, user.email, e)
      await approveAccess(e).catch(() => {})   // reușește doar pentru administratorul aplicației
      sendInvitationEmail({ toEmail: e, inviterName: numeDin(user.displayName, user.email), inviterEmail: user.email, projectName: project.name })
      setGata(e); setEmail('')
    } catch { setErr('Invitația nu s-a salvat. Încearcă din nou.') }
    setRun(false)
  }
  const scoate = async m => { if (!window.confirm(`Scoți pe ${numeDin(m.name, m.email)} din proiect? Nu va mai vedea proiectul și mesajele.`)) return; try { await removeProjectMember(user.uid, project.id, m.uid); toast('Accesul a fost retras') } catch { toast('Accesul nu s-a putut retrage. Încearcă din nou') } }
  return (
    <div style={{ color: T.text }}>
      {toti.map(m => <div key={m.uid} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${T.border}` }}>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}>{numeDin(m.name, m.email)}{m.uid === user.uid ? ' (tu)' : ''}</div><div style={{ fontSize: 13, color: T.textMd, overflowWrap: 'anywhere' }}>{m.email}</div></div>
        {m.titular ? <span style={{ fontSize: 13, color: T.textMd }}>Titular</span> : !project._isCollab ? <button onClick={() => scoate(m)} style={btn()}>Scoate</button> : null}</div>)}
      {!project._isCollab && <div style={{ marginTop: 16 }}>
        <label htmlFor="inv-email" style={{ fontSize: 14, fontWeight: 600 }}>Invită un colaborator</label>
        <div style={{ display: 'flex', gap: 8, margin: '6px 0', flexWrap: 'wrap' }}><input id="inv-email" type="email" value={email} onChange={e => { setEmail(e.target.value); setErr('') }} onKeyDown={e => e.key === 'Enter' && !run && invita()} placeholder="nume@exemplu.ro" style={{ flex: '1 1 180px', minWidth: 0, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 16, fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box' }} /><button disabled={run} onClick={invita} style={btn(true)}>Invită</button></div>
        <div role="alert" style={{ fontSize: 13, color: T.red }}>{err}</div>
        <p style={{ fontSize: 13, color: T.textMd, margin: '6px 0 0' }}>Vede fazele, avizele, specialitățile și chatul acestui proiect, fără să le modifice. Nu vede Contract, Financiar, Oferte sau memoriile.{membri.length === 0 ? ' Primește și acces în aplicație.' : ''}</p>
        {gata && <div style={{ background: T.greenBg, borderRadius: 8, padding: 12, marginTop: 12 }}><p style={{ margin: '0 0 10px', fontSize: 14 }}>Invitația pentru {gata} este salvată. Trimite-i și linkul:</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{typeof navigator.share === 'function' && <button style={btn(true)} onClick={() => navigator.share({ text }).catch(() => {})}>Trimite</button>}<a style={btn()} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>WhatsApp</a><a style={btn()} href={`mailto:${encodeURIComponent(gata)}?subject=${encodeURIComponent('Invitație ArchPlan: ' + project.name)}&body=${encodeURIComponent(text)}`}>Email</a></div></div>}
      </div>}
    </div>)
}

// Accesul unui utilizator la proiectele tale
export function AccesProiecte({ email, projects, echipe, user, T, toast }) {
  const [trimise, setTrimise] = useState([])
  const b = { minHeight: 36, padding: '6px 14px', borderRadius: 8, border: `1px solid ${T.border}`, background: 'transparent', color: T.text, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }
  if (!projects.length) return <div style={{ fontSize: 13, color: T.textMd }}>Nu ai proiecte proprii.</div>
  return projects.map(p => {
    const m = Object.entries(echipe[p.id] || {}).find(([, d]) => d.email === email)
    const invita = async () => { try { await inviteToProject(user.uid, p.id, p.name, user.email, email); setTrimise([...trimise, p.id]); toast('Invitația așteaptă acceptarea în contul colegului') } catch { toast('Invitația nu s-a salvat') } }
    const scoate = async () => { if (!window.confirm(`Scoți pe ${email} din ${p.name}?`)) return; try { await removeProjectMember(user.uid, p.id, m[0]); toast('Accesul a fost retras') } catch { toast('Accesul nu s-a putut retrage') } }
    return <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', fontSize: 14, color: T.text }}><span style={{ flex: 1, minWidth: 0 }}>{p.name}</span>{m ? <><span style={{ fontSize: 13, color: T.green }}>Are acces</span><button style={b} onClick={scoate}>Scoate</button></> : trimise.includes(p.id) ? <span style={{ fontSize: 13, color: T.textMd }}>Invitație trimisă</span> : <button style={b} onClick={invita}>Invită</button>}</div>
  })
}

export default function ChatProiect({ project, user, T, toast, citit, inaltime, onMesajNou }) {
  const { ownerUid, toti } = useEchipa(project, user)
  const [canal, setCanal] = useState(() => (CANALE.find(c => necitite(project, citit, user.uid, c[0])) || CANALE[0])[0])
  const [msgs, setMsgs] = useState(null), [text, setText] = useState(''), [run, setRun] = useState(false), [echipa, setEchipa] = useState(false), [ales, setAles] = useState(null), [err, setErr] = useState(false)
  const lista = useRef(null), inp = useRef(null), stiute = useRef(null)
  const eu = numeDin(user.displayName, user.email), eticheta = CANALE.find(c => c[0] === canal)[1]

  useEffect(() => {
    setMsgs(null); setErr(false); stiute.current = null
    return listenMessages(ownerUid, project.id, canal, m => {
      if (stiute.current && m.some(x => !stiute.current.has(x.id) && x.uid !== user.uid)) onMesajNou?.()
      stiute.current = new Set(m.map(x => x.id)); setMsgs(m)
    }, () => setErr(true))
  }, [ownerUid, project.id, canal])
  useEffect(() => { if (lista.current) lista.current.scrollTop = lista.current.scrollHeight }, [msgs, echipa])
  // Se marchează citit doar ce e chiar pe ecran
  useEffect(() => {
    const g = () => { if (document.hidden || echipa || !msgs?.length) return; const t = Math.max(...msgs.map(m => m.createdAt || 0)); if (t > (citit?.[project.id]?.[canal] || 0) && msgs.some(m => m.uid !== user.uid)) marcheazaCitit(user.uid, project.id, canal, t) }
    g(); document.addEventListener('visibilitychange', g); return () => document.removeEventListener('visibilitychange', g)
  }, [msgs, echipa, citit])

  const q = /(^|\s)@([^\s@]*)$/.exec(text)?.[2]
  const propuneri = useMemo(() => q === undefined ? [] : toti.filter(m => m.uid !== user.uid && numeDin(m.name, m.email).toLowerCase().includes(q.toLowerCase())).slice(0, 5), [q, toti])
  const trimite = async () => {
    const t = text.trim(); if (!t || run) return
    if (t.length > 4000) return toast('Mesajul e prea lung. Împarte-l în două')
    setRun(true)
    try {
      await sendMessage(ownerUid, project.id, canal, { uid: user.uid, displayName: eu, text: t }); setText('')
      toti.filter(m => m.uid !== user.uid && m.email && t.toLowerCase().includes('@' + numeDin(m.name, m.email).toLowerCase())).forEach(async m => { if (await sendMentionEmail({ toEmail: m.email, toName: numeDin(m.name, m.email), mentionedBy: eu, projectName: project.name, channel: canal, messageText: t, projectId: project.id })) toast(`Email trimis la ${m.email}`) })
    } catch { toast('Mesajul nu s-a trimis. Verifică conexiunea și încearcă din nou') }
    setRun(false); inp.current?.focus()
  }
  const sterge = async m => { if (!window.confirm('Ștergi mesajul pentru toată lumea?')) return; try { await deleteMessage(ownerUid, project.id, canal, m.id); setAles(null) } catch { toast('Mesajul nu s-a șters') } }
  const pil = on => ({ minHeight: 38, padding: '6px 14px', borderRadius: 19, border: `1px solid ${on ? T.accent : T.border}`, background: on ? T.accentBg : 'transparent', color: on ? T.accent : T.text, fontSize: 14, fontWeight: on ? 700 : 400, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', flex: 'none' })
  let z = ''
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: inaltime || '100%', minHeight: 0, color: T.text, background: T.bg }}>
      <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderBottom: `1px solid ${T.border}`, overflowX: 'auto', scrollbarWidth: 'none', flex: 'none' }}>
        <button aria-pressed={echipa} onClick={() => setEchipa(!echipa)} style={{ ...pil(echipa), borderRadius: 8 }}>Echipa ({toti.length})</button>
        {CANALE.map(([k, l]) => { const n = k === canal && !echipa ? 0 : necitite(project, citit, user.uid, k); return <button key={k} aria-pressed={!echipa && canal === k} onClick={() => { setCanal(k); setEchipa(false) }} style={pil(!echipa && canal === k)}>{l}{n > 0 && <b style={{ marginLeft: 6, background: T.red, color: '#fff', borderRadius: 9, padding: '1px 6px', fontSize: 12 }}>{n}</b>}</button> })}
      </div>
      {echipa ? <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}><div style={{ maxWidth: 620 }}><Echipa {...{ project, user, T, toast }} /></div></div> : <>
        <div ref={lista} role="log" aria-label={`Mesaje ${eticheta}`} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px' }}>
          {err ? <p style={{ fontSize: 14, color: T.red }}>Nu ai acces la mesajele acestui proiect sau conexiunea a căzut.</p> : !msgs ? <p style={{ fontSize: 14, color: T.textMd }}>Se încarcă mesajele…</p> : !msgs.length && <p style={{ textAlign: 'center', color: T.textMd, fontSize: 14, paddingTop: 28 }}>Niciun mesaj în {eticheta}.{toti.length < 2 && !project._isCollab ? ' Apasă „Echipa” ca să inviți colaboratori.' : ''}</p>}
          {!err && msgs?.map((m, i) => {
            const d = new Date(m.createdAt || Date.now()), zz = ziua(d), cap = zz !== z; z = zz
            const meu = m.uid === user.uid, pot = meu || !project._isCollab, leg = cap || msgs[i - 1]?.uid !== m.uid
            return <React.Fragment key={m.id}>{cap && <div style={{ textAlign: 'center', fontSize: 13, color: T.textMd, margin: '10px 0' }}>{zz}</div>}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: meu ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                {leg && !meu && <span style={{ fontSize: 13, fontWeight: 600, color: T.textMd, margin: '4px 4px 3px' }}>{m.displayName || 'Utilizator'}</span>}
                <div onClick={e => pot && e.target.tagName !== 'A' && setAles(ales === m.id ? null : m.id)} style={{ maxWidth: 'min(82%,620px)', boxSizing: 'border-box', background: meu ? '#1f5fbf' : T.panel, color: meu ? '#fff' : T.text, border: `1px solid ${meu ? '#1f5fbf' : T.border}`, borderRadius: 14, padding: '8px 12px', fontSize: 15, lineHeight: 1.4, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', cursor: pot ? 'pointer' : 'default' }}>
                  <Text s={m.text} c={meu ? '#fff' : T.accent} />
                  {Object.values(m.attachments || {}).filter(a => sigur(a.url)).map((a, j) => <div key={j}><a href={a.url} target="_blank" rel="noopener noreferrer" style={{ color: meu ? '#fff' : T.accent }}>{a.name || a.url}</a></div>)}
                  <span style={{ display: 'block', fontSize: 12, opacity: .85, textAlign: 'right', marginTop: 2 }}>{ora(d)}</span></div>
                {ales === m.id && <button onClick={() => sterge(m)} style={{ minHeight: 40, padding: '6px 12px', marginTop: 4, border: `1px solid ${T.red}`, borderRadius: 8, background: 'transparent', color: T.red, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>Șterge mesajul</button>}
              </div></React.Fragment> })}
        </div>
        {propuneri.length > 0 && <div style={{ display: 'flex', gap: 6, padding: '8px 12px 0', flexWrap: 'wrap', flex: 'none' }}>{propuneri.map(m => <button key={m.uid} onClick={() => { setText(text.replace(/@([^\s@]*)$/, '@' + numeDin(m.name, m.email) + ' ')); inp.current?.focus() }} style={pil()}>@{numeDin(m.name, m.email)}</button>)}</div>}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', padding: '10px 12px calc(10px + env(safe-area-inset-bottom, 0px))', borderTop: `1px solid ${T.border}`, background: T.sidebar, flex: 'none' }}>
          <textarea ref={inp} rows={Math.min(5, Math.max(1, text.split('\n').length, Math.ceil(text.length / 38)))} value={text} onChange={e => setText(e.target.value)} aria-label="Mesaj" placeholder={`Scrie în ${eticheta}`} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); trimite() } }} style={{ flex: 1, minWidth: 0, resize: 'none', background: T.panel, border: `1px solid ${T.border}`, borderRadius: 12, padding: '10px 14px', color: T.text, fontSize: 16, lineHeight: 1.35, fontFamily: 'inherit', boxSizing: 'border-box' }} />
          <button onClick={trimite} onMouseDown={e => e.preventDefault()} disabled={!text.trim() || run} style={{ minHeight: 44, padding: '0 16px', borderRadius: 12, border: 0, background: '#1f5fbf', color: '#fff', fontWeight: 700, fontSize: 15, opacity: !text.trim() || run ? .5 : 1, cursor: 'pointer', fontFamily: 'inherit' }}>Trimite</button>
        </div></>}
    </div>)
}
