// Chatul proiectului și echipa, comune pentru telefon și calculator
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { trimiteMesaj, deleteMessage, listenProjectMembers, removeProjectMember, inviteToProject, approveAccess } from '../lib/db.js'
import { sendMentionEmail, sendInvitationEmail } from '../lib/emailService.js'
import { CANALE, numeCanal, marcheazaCitit, necitite, mesaje, stareMesaj, titular } from '../lib/citit.js'
import { anunta } from '../lib/push.js'

const numeDin = (n, e) => n || (e || '').split('@')[0] || 'Utilizator'
const ora = d => d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
const ziua = d => { const a = new Date(), i = new Date(a); i.setDate(a.getDate() - 1); return d.toDateString() === a.toDateString() ? 'Astăzi' : d.toDateString() === i.toDateString() ? 'Ieri' : d.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }) }
const sigur = u => /^https?:\/\//i.test(u || '')
const Text = ({ s, c }) => String(s || '').split(/(https?:\/\/[^\s<]+)/g).map((x, i) => sigur(x) ? <a key={i} href={x} target="_blank" rel="noopener noreferrer" style={{ color: c, textDecoration: 'underline' }}>{x}</a> : x)

export function useEchipa(project, user) {
  const ownerUid = project._isCollab ? project.ownerUid : user.uid
  const [m, setM] = useState([])
  useEffect(() => { setM([]); return listenProjectMembers(ownerUid, project.id, setM) }, [ownerUid, project.id])
  const sef = project._isCollab ? { uid: ownerUid, email: project.ownerEmail, name: numeDin('', project.ownerEmail) } : { uid: user.uid, email: user.email, name: numeDin(user.displayName, user.email) }
  return { ownerUid, membri: m, toti: [{ ...sef, titular: true }, ...m] }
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

const inCurs = new Set()
const Bife = ({ st, clar }) => {
  const c = st === 'vazut' ? (clar ? '#7fe3ff' : '#1a8fd1') : 'currentColor', et = { curs: 'Se trimite', trimis: 'Trimis', primit: 'Primit', vazut: 'Văzut' }[st]
  return <svg role="img" aria-label={et} data-bifa={st} width="18" height="11" viewBox="0 0 18 11" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 5, verticalAlign: -1 }}>{st === 'curs' ? <><circle cx="9" cy="5.5" r="4.4" /><path d="M9 3v2.6l1.7 1" /></> : <><path d="M1.5 6l3 3L11 1.8" />{st !== 'trimis' && <path d="M8.2 8.2l.9.8L16 1.8" />}</>}</svg>
}

function Mesaj({ m, p, user, T, echipa, cap, leg, proiect, ales, setAles, sterge, onProiect }) {
  const meu = m.uid === user.uid, pot = meu || !p._isCollab, d = new Date(m.createdAt || Date.now()), st = meu ? (inCurs.has(m.id) ? { stare: 'curs', oameni: [] } : stareMesaj(m, p, echipa)) : null
  return <>{cap && <div style={{ textAlign: 'center', fontSize: 13, color: T.textMd, margin: '10px 0' }}>{cap}</div>}
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: meu ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
      {leg && !meu && <span style={{ fontSize: 13, fontWeight: 600, color: T.textMd, margin: '4px 4px 3px' }}>{m.displayName || 'Utilizator'}</span>}
      <div onClick={e => pot && !e.target.closest('a,button') && setAles(ales === m.id ? null : m.id)} style={{ maxWidth: 'min(82%,620px)', boxSizing: 'border-box', background: meu ? '#1f5fbf' : T.panel, color: meu ? '#fff' : T.text, border: `1px solid ${meu ? '#1f5fbf' : T.border}`, borderRadius: 14, padding: '8px 12px', fontSize: 15, lineHeight: 1.4, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', cursor: pot ? 'pointer' : 'default' }}>
        {proiect && <button onClick={() => onProiect(p.id)} style={{ display: 'block', background: 'none', border: 0, padding: '2px 0 4px', margin: 0, color: meu ? '#cfe2ff' : T.accent, fontSize: 13, fontWeight: 700, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}>{p.name}{m.canal !== 'general' ? `, ${numeCanal(m.canal)}` : ''}</button>}
        <Text s={m.text} c={meu ? '#fff' : T.accent} />
        {Object.values(m.attachments || {}).filter(a => sigur(a.url)).map((a, j) => <div key={j}><a href={a.url} target="_blank" rel="noopener noreferrer" style={{ color: meu ? '#fff' : T.accent }}>{a.name || a.url}</a></div>)}
        <span style={{ display: 'block', fontSize: 12, textAlign: 'right', marginTop: 2, opacity: .95 }}>{ora(d)}{st && <Bife st={st.stare} clar />}</span></div>
      {ales === m.id && <div style={{ marginTop: 4, fontSize: 13, color: T.textMd, textAlign: meu ? 'right' : 'left' }}>
        {st?.oameni.map(x => <div key={x.uid}>{numeDin(x.name, x.email)}: {x.vazut ? 'văzut' : x.primit ? 'primit' : 'încă neprimit'}</div>)}
        <button onClick={() => sterge(m, p)} style={{ minHeight: 40, padding: '6px 12px', marginTop: 4, border: `1px solid ${T.red}`, borderRadius: 8, background: 'transparent', color: T.red, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>Șterge mesajul</button></div>}
    </div></>
}

// Lista de mesaje și câmpul de scris, folosite și în proiect, și în Mesaje
function Flux({ msgs, proiecte, tinta, canal, echipe, user, T, toast, citit, multe, selector, onProiect, gol, faraMargine }) {
  const [text, setText] = useState(''), [ales, setAles] = useState(null), [cate, setCate] = useState(150), [, bate] = useState(0)
  const lista = useRef(null), inp = useRef(null), jos = useRef(true), eu = numeDin(user.displayName, user.email)
  const p = proiecte.find(x => x.id === tinta), echipa = echipe[tinta] || [], ultim = msgs[msgs.length - 1]?.id
  useEffect(() => { jos.current = true }, [tinta, canal, multe])
  useEffect(() => { const l = lista.current; if (l && (jos.current || msgs[msgs.length - 1]?.uid === user.uid)) l.scrollTop = l.scrollHeight }, [ultim, tinta, canal, multe])
  useEffect(() => {
    const g = () => {
      if (document.hidden) return
      const max = {}; for (const m of msgs) if (m.uid !== user.uid) { const k = m.pid + '|' + m.canal; max[k] = Math.max(max[k] || 0, m.createdAt || 0) }
      for (const k in max) { const [pid, c] = k.split('|'); if (max[k] > (citit?.[pid]?.[c] || 0)) { const pr = proiecte.find(x => x.id === pid); if (pr) marcheazaCitit(pr, user.uid, c, max[k]) } }
    }
    g(); document.addEventListener('visibilitychange', g); return () => document.removeEventListener('visibilitychange', g)
  }, [msgs, citit])
  const q = /(^|\s)@([^\s@]*)$/.exec(text)?.[2]
  const propuneri = q === undefined ? [] : echipa.filter(m => m.uid !== user.uid && numeDin(m.name, m.email).toLowerCase().includes(q.toLowerCase())).slice(0, 5)
  const trimite = () => {
    const t = text.trim(); if (!t) return
    if (!p) return toast('Alege proiectul despre care scrii')
    if (t.length > 4000) return toast('Mesajul e prea lung. Împarte-l în două')
    const own = titular(p, user.uid), { id, gata } = trimiteMesaj(own, p.id, canal, { uid: user.uid, displayName: eu, text: t })
    inCurs.add(id); setText(''); jos.current = true; inp.current?.focus()
    gata.then(() => {
      inCurs.delete(id); bate(x => x + 1); if (echipa.length > 1) anunta(own, p.id, canal, id)
      echipa.filter(m => m.uid !== user.uid && m.email && t.toLowerCase().includes('@' + numeDin(m.name, m.email).toLowerCase())).forEach(async m => { if (await sendMentionEmail({ toEmail: m.email, toName: numeDin(m.name, m.email), mentionedBy: eu, projectName: p.name, channel: canal, messageText: t, projectId: p.id })) toast(`Email trimis la ${m.email}`) })
    }, () => { inCurs.delete(id); setText(x => x || t); toast('Mesajul nu s-a trimis. Încearcă din nou') })
  }
  const sterge = async (m, pr) => { if (!window.confirm('Ștergi mesajul pentru toată lumea?')) return; try { await deleteMessage(titular(pr, user.uid), pr.id, m.canal, m.id); setAles(null) } catch { toast('Mesajul nu s-a șters') } }
  const vizibile = msgs.slice(-cate); let z = ''
  return <>
    <div ref={lista} role="log" aria-label="Mesaje" onScroll={e => { const l = e.currentTarget; jos.current = l.scrollHeight - l.scrollTop - l.clientHeight < 80 }} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px' }}>
      {msgs.length > cate && <button onClick={() => setCate(cate + 150)} style={{ display: 'block', margin: '0 auto 10px', minHeight: 40, padding: '6px 14px', borderRadius: 8, border: `1px solid ${T.border}`, background: 'transparent', color: T.text, fontSize: 14, fontFamily: 'inherit' }}>Arată mai vechi</button>}
      {!msgs.length && <p style={{ textAlign: 'center', color: T.textMd, fontSize: 14, paddingTop: 28 }}>{gol}</p>}
      {vizibile.map((m, i) => { const zz = ziua(new Date(m.createdAt || Date.now())), nou = zz !== z; z = zz; const a = vizibile[i - 1]; return <Mesaj key={m.id} {...{ m, user, T, ales, setAles, sterge, onProiect }} p={proiecte.find(x => x.id === m.pid)} echipa={echipe[m.pid] || []} cap={nou && zz} leg={nou || a?.uid !== m.uid || a?.pid !== m.pid} proiect={multe && (nou || a?.pid !== m.pid || a?.canal !== m.canal)} /> })}
    </div>
    {propuneri.length > 0 && <div style={{ display: 'flex', gap: 6, padding: '8px 12px 0', flexWrap: 'wrap', flex: 'none' }}>{propuneri.map(m => <button key={m.uid} onClick={() => { setText(text.replace(/@([^\s@]*)$/, '@' + numeDin(m.name, m.email) + ' ')); inp.current?.focus() }} style={pil(T)}>@{numeDin(m.name, m.email)}</button>)}</div>}
    <div style={{ padding: faraMargine ? '8px 12px' : '8px 12px calc(8px + env(safe-area-inset-bottom, 0px))', borderTop: `1px solid ${T.border}`, background: T.sidebar, flex: 'none' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <div className="camp-mesaj" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'flex-end', background: T.panel, border: `1px solid ${T.border}`, borderRadius: 12 }}>{selector}
          <textarea ref={inp} rows={Math.min(5, Math.max(1, text.split('\n').length, Math.ceil(text.length / (selector ? 24 : 34))))} value={text} onChange={e => setText(e.target.value)} aria-label="Mesaj" placeholder="Scrie un mesaj" onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); trimite() } }} style={{ flex: 1, minWidth: 0, resize: 'none', background: 'transparent', border: 0, outline: 'none', padding: '11px 12px', color: T.text, fontSize: 16, lineHeight: 1.35, fontFamily: 'inherit', boxSizing: 'border-box' }} /></div>
        <button onClick={trimite} onMouseDown={e => e.preventDefault()} disabled={!text.trim()} style={{ minHeight: 44, padding: '0 16px', borderRadius: 12, border: 0, background: '#1f5fbf', color: '#fff', fontWeight: 700, fontSize: 15, opacity: text.trim() ? 1 : .5, cursor: 'pointer', fontFamily: 'inherit' }}>Trimite</button></div>
    </div></>
}
const pil = (T, on) => ({ minHeight: 38, padding: '6px 14px', borderRadius: 19, border: `1px solid ${on ? T.accent : T.border}`, background: on ? T.accentBg : 'transparent', color: on ? T.accent : T.text, fontSize: 14, fontWeight: on ? 700 : 400, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', flex: 'none' })
const Nr = ({ n, T }) => n > 0 ? <b style={{ marginLeft: 6, background: T.red, color: '#fff', borderRadius: 9, padding: '1px 6px', fontSize: 12 }}>{n}</b> : null
const useSunet = (msgs, user, f) => { const st = useRef(null); useEffect(() => { if (st.current && msgs.some(m => m.uid !== user.uid && !st.current.has(m.id))) f?.(); st.current = new Set(msgs.map(m => m.id)) }, [msgs]) }

export default function ChatProiect({ project, user, T, toast, citit, inaltime, onMesajNou }) {
  const { toti } = useEchipa(project, user)
  const [canal, setCanal] = useState(() => (CANALE.find(c => necitite(project, citit, user.uid, c[0])) || CANALE[0])[0]), [echipa, setEchipa] = useState(false)
  const msgs = useMemo(() => mesaje(project, canal).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)), [project.channels, canal])
  useSunet(msgs, user, onMesajNou)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: inaltime || '100%', minHeight: 0, color: T.text, background: T.bg }}>
      <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderBottom: `1px solid ${T.border}`, overflowX: 'auto', scrollbarWidth: 'none', flex: 'none' }}>
        <button aria-pressed={echipa} onClick={() => setEchipa(!echipa)} style={{ ...pil(T, echipa), borderRadius: 8 }}>Echipa ({toti.length})</button>
        {CANALE.map(([k, l]) => <button key={k} aria-pressed={!echipa && canal === k} onClick={() => { setCanal(k); setEchipa(false) }} style={pil(T, !echipa && canal === k)}>{l}<Nr T={T} n={k === canal && !echipa ? 0 : necitite(project, citit, user.uid, k)} /></button>)}
      </div>
      {echipa ? <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}><div style={{ maxWidth: 620 }}><Echipa {...{ project, user, T, toast }} /></div></div>
        : <Flux {...{ msgs, user, T, toast, citit, canal }} proiecte={[project]} tinta={project.id} echipe={{ [project.id]: toti }} gol={`Niciun mesaj în ${numeCanal(canal)}.${toti.length < 2 && !project._isCollab ? ' Apasă „Echipa” ca să inviți colaboratori.' : ''}`} />}
    </div>)
}

// Toate conversațiile într-un singur loc; fiecare mesaj spune despre ce proiect este
export function Mesaje({ proiecte, user, T, toast, citit, pid, inaltime, onMesajNou, onDeschide, faraMargine }) {
  const [f, setF] = useState(pid || ''), [despre, setDespre] = useState(() => localStorage.getItem('archplan_despre') || ''), [echipe, setEchipe] = useState({})
  useEffect(() => { if (pid !== undefined && pid !== null) setF(pid) }, [pid])
  const ids = proiecte.map(p => p.id).join()
  useEffect(() => { const u = proiecte.map(p => listenProjectMembers(titular(p, user.uid), p.id, m => setEchipe(e => ({ ...e, [p.id]: [p._isCollab ? { uid: p.ownerUid, email: p.ownerEmail } : { uid: user.uid, email: user.email, name: user.displayName }, ...m] })))); return () => u.forEach(x => x()) }, [ids])
  const activ = proiecte.some(p => p.id === f) ? f : ''
  const msgs = useMemo(() => proiecte.filter(p => !activ || p.id === activ).flatMap(p => mesaje(p)).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)), [proiecte, activ])
  useSunet(msgs, user, onMesajNou)
  const ultimul = msgs[msgs.length - 1]?.pid, tinta = activ || (proiecte.some(p => p.id === despre) ? despre : ultimul || (proiecte.length === 1 ? proiecte[0].id : ''))
  const ord = useMemo(() => { const t = Object.fromEntries(proiecte.map(p => [p.id, Math.max(0, ...mesaje(p).map(m => m.createdAt || 0))])); return [...proiecte].sort((a, b) => t[b.id] - t[a.id]) }, [proiecte])
  // „PUD 1 - Locuințe Cernica” devine „PUD 1”, dacă nu se confundă cu alt proiect
  const scurt = id => { const f = p => p.name.split(/\s+[-–—]\s+/)[0], p = proiecte.find(x => x.id === id); return p ? (proiecte.filter(x => f(x) === f(p)).length > 1 ? p.name : f(p)) : '' }
  if (!proiecte.length) return <p style={{ padding: 24, fontSize: 14, color: T.textMd }}>Conversațiile apar aici după ce ai un proiect.</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: inaltime || '100%', minHeight: 0, color: T.text, background: T.bg }}>
      <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderBottom: `1px solid ${T.border}`, overflowX: 'auto', scrollbarWidth: 'none', flex: 'none' }}>
        <button aria-pressed={!activ} onClick={() => setF('')} style={pil(T, !activ)}>Toate</button>
        {ord.map(p => <button key={p.id} aria-pressed={activ === p.id} onClick={() => setF(p.id)} style={pil(T, activ === p.id)}>{scurt(p.id)}<Nr T={T} n={necitite(p, citit, user.uid)} /></button>)}
        {activ && <button onClick={() => onDeschide(activ)} style={{ ...pil(T), border: 0, color: T.accent, fontWeight: 600 }}>Deschide proiectul</button>}
      </div>
      <Flux {...{ msgs, user, T, toast, citit, echipe, proiecte, tinta }} canal="general" multe={!activ} onProiect={setF} gol="Niciun mesaj încă. Alege proiectul și scrie primul."
        faraMargine={faraMargine} selector={!activ && <span style={{ position: 'relative', flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, maxWidth: 110, height: 30, margin: '7px 0 7px 7px', padding: '0 8px', borderRadius: 7, background: T.accentBg, color: T.accent, fontSize: 13, fontWeight: 700 }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tinta ? scurt(tinta) : 'Proiect'}</span><svg aria-hidden="true" width="9" height="6" viewBox="0 0 9 6" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ flex: 'none' }}><path d="M1 1l3.5 3.5L8 1" /></svg>
          <select aria-label="Despre" value={tinta} onChange={e => { setDespre(e.target.value); localStorage.setItem('archplan_despre', e.target.value) }} style={{ position: 'absolute', inset: '-7px 0', width: '100%', height: 44, opacity: 0, fontSize: 16, cursor: 'pointer' }}>{!tinta && <option value="">Alege proiectul</option>}{proiecte.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></span>} />
    </div>)
}
