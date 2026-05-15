import { useEffect, useState } from 'react'
import { CalendarClock, Clock, Copy, FileText, History, Mail, RefreshCw, StickyNote, TrendingUp, X } from 'lucide-react'
import toast from 'react-hot-toast'
import PremiumLoader from './PremiumLoader'
import { addNote, fetchActivities, fetchNotes, generateAI, updateFollowup } from '../utils/api'

const PRI = {
  High: { bg:'#FFF0DC', color:'#7A2D00', dot:'#F57C00', label:'High Priority' },
  Medium: { bg:'#EFF6FF', color:'#1E40AF', dot:'#60A5FA', label:'Medium Priority' },
  Low: { bg:'#F0F7EC', color:'#2E5C1A', dot:'#639922', label:'Low Priority' },
}

export default function LeadPanel({ lead, onClose, onLeadUpdate }) {
  const [ai, setAi] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('summary')
  const [notes, setNotes] = useState([])
  const [activities, setActivities] = useState([])
  const [noteText, setNoteText] = useState('')
  const [followupDate, setFollowupDate] = useState('')

  const loadAI = (force = false) => {
    setLoading(true)
    if (force) setAi(null)
    generateAI(lead.id, force)
      .then(r => {
        setAi(r.data)
        onLeadUpdate?.({ ...lead, ai_priority: r.data.ai_priority })
      })
      .catch(() => setAi({ error: true }))
      .finally(() => setLoading(false))
  }

  const loadWorkflow = () => {
    Promise.all([fetchNotes(lead.id), fetchActivities(lead.id)])
      .then(([notesRes, activityRes]) => {
        setNotes(notesRes.data.notes)
        setActivities(activityRes.data.activities)
      })
      .catch(() => {})
  }

  useEffect(() => {
    if (!lead) return
    setAi(null)
    setTab('summary')
    setNoteText('')
    setFollowupDate(lead.next_followup_at ? lead.next_followup_at.slice(0, 10) : '')
    loadAI(false)
    loadWorkflow()
  }, [lead?.id])

  const copy = () => {
    if (!ai?.ai_followup) return
    navigator.clipboard.writeText(ai.ai_followup)
      .then(() => toast.success('Email copied'))
      .catch(() => toast.error('Copy failed'))
  }

  const saveFollowup = async () => {
    setSaving(true)
    try {
      const res = await updateFollowup(lead.id, followupDate)
      onLeadUpdate?.(res.data.lead)
      loadWorkflow()
      toast.success(followupDate ? 'Follow-up scheduled' : 'Follow-up cleared')
    } catch {
      toast.error('Could not update follow-up')
    } finally {
      setSaving(false)
    }
  }

  const submitNote = async (e) => {
    e.preventDefault()
    if (noteText.trim().length < 2) return toast.error('Add a little more detail')
    setSaving(true)
    try {
      const res = await addNote(lead.id, noteText.trim())
      setNotes(prev => [res.data.note, ...prev])
      setNoteText('')
      loadWorkflow()
      toast.success('Note added')
    } catch {
      toast.error('Could not add note')
    } finally {
      setSaving(false)
    }
  }

  if (!lead) return null
  const ps = PRI[ai?.ai_priority || lead.ai_priority] || PRI.Medium

  return (
    <div
      style={{ position:'fixed', inset:0, zIndex:50, display:'flex', justifyContent:'flex-end', background:'rgba(26,18,8,0.48)', backdropFilter:'blur(2px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="panel-animate" style={{ width:500, background:'var(--cream)', borderLeft:'1px solid var(--silk)', display:'flex', flexDirection:'column', maxHeight:'100vh', overflowY:'auto' }}>
        <div style={{ background:'var(--charcoal)', padding:'18px 22px', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
            <div>
              <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:20, fontWeight:300, color:'#FFE0B2', letterSpacing:'0.03em' }}>{lead.name}</div>
              <div style={{ fontSize:11, color:'rgba(255,179,71,0.5)', marginTop:3 }}>{lead.business_type} · {lead.status}</div>
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <PanelIconBtn title="Regenerate AI" onClick={() => loadAI(true)}><RefreshCw size={13}/></PanelIconBtn>
              <PanelIconBtn title="Close" onClick={onClose}><X size={14}/></PanelIconBtn>
            </div>
          </div>

          <div style={{ display:'flex', gap:2, marginTop:14, flexWrap:'wrap' }}>
            {[['summary','Summary'], ['email','Follow-up'], ['notes','Notes'], ['timeline','Timeline']].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} style={{
                padding:'6px 12px', borderRadius:6, fontSize:12,
                fontFamily:'"Outfit",sans-serif', cursor:'pointer', border:'none',
                background: tab === key ? 'rgba(255,179,71,0.18)' : 'transparent',
                color: tab === key ? '#FFB347' : 'rgba(255,240,220,0.4)',
                fontWeight: tab === key ? 500 : 400,
              }}>{label}</button>
            ))}
          </div>
        </div>

        <div style={{ flex:1, padding:'20px 22px' }}>
          <PanelSectionLabel>Contact</PanelSectionLabel>
          <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:10, overflow:'hidden', marginBottom:16 }}>
            {[
              ['Email', lead.email],
              ['Phone', lead.phone || '-'],
              ['Submitted', new Date(lead.created_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })],
              ['Status', lead.status],
              ['Score', lead.lead_score ? `${lead.lead_score}/100` : 'Pending'],
            ].map(([key, value], index, arr) => (
              <div key={key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 14px', borderBottom:index < arr.length - 1 ? '1px solid var(--silk)' : 'none', fontSize:12.5 }}>
                <span style={{ color:'var(--soft)' }}>{key}</span>
                <span style={{ fontWeight:500, color:'var(--charcoal)' }}>{value}</span>
              </div>
            ))}
          </div>

          <PanelSectionLabel>Inquiry</PanelSectionLabel>
          <div style={{ background:'var(--or-50)', border:'1px solid var(--or-200)', borderRadius:10, padding:'12px 14px', marginBottom:16 }}>
            <p style={{ fontSize:13, color:'var(--ink)', lineHeight:1.65, fontStyle:'italic' }}>"{lead.message}"</p>
          </div>

          <PanelSectionLabel>Follow-up</PanelSectionLabel>
          <div style={{ display:'flex', gap:8, marginBottom:16 }}>
            <div style={{ position:'relative', flex:1 }}>
              <CalendarClock size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--pale)' }} />
              <input
                type="date"
                value={followupDate}
                onChange={e => setFollowupDate(e.target.value)}
                style={{ width:'100%', padding:'8px 10px 8px 32px', border:'1px solid var(--silk)', borderRadius:8, background:'var(--stone)', color:'var(--charcoal)', fontSize:12.5, fontFamily:'"Outfit",sans-serif' }}
              />
            </div>
            <button onClick={saveFollowup} disabled={saving} style={primaryBtn()}>{saving ? 'Saving' : 'Save'}</button>
          </div>

          {tab === 'summary' && (
            <>
              <PanelSectionLabel>AI Summary</PanelSectionLabel>
              <PanelShell icon={FileText} label="Lead Intelligence" tone="orange">
                {loading ? <PremiumLoader label="Generating summary" compact /> :
                  ai?.error ? <p style={{ color:'var(--soft)', fontSize:13 }}>AI unavailable. Local fallback content is still available on new leads.</p> :
                  ai ? (
                    <>
                      <p style={{ fontSize:13, color:'var(--ink)', lineHeight:1.68 }}>{ai.ai_summary}</p>
                      <div style={{ display:'inline-flex', alignItems:'center', gap:6, marginTop:10, padding:'5px 12px', borderRadius:20, background:ps.bg }}>
                        <span style={{ width:6, height:6, borderRadius:'50%', background:ps.dot }}/>
                        <span style={{ fontSize:11.5, color:ps.color, fontWeight:500 }}>{ps.label}</span>
                      </div>
                    </>
                  ) : null}
              </PanelShell>

              {ai && !ai.error && (
                <div style={{ background:'var(--bl-50)', border:'1px solid var(--bl-100)', borderRadius:10, padding:'12px 14px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                    <TrendingUp size={13} style={{ color:'var(--bl-600)' }}/>
                    <span style={{ fontSize:10, letterSpacing:'0.16em', textTransform:'uppercase', color:'var(--bl-600)', fontWeight:500 }}>Suggested Next Action</span>
                  </div>
                  <p style={{ fontSize:12.5, color:'var(--bl-800)', lineHeight:1.6 }}>
                    {ai.ai_priority === 'High'
                      ? 'Follow up within 24 hours. This lead shows strong buying intent and should be prioritised immediately.'
                      : ai.ai_priority === 'Low'
                      ? 'Add to nurture sequence. Schedule a follow-up in 7-14 days and monitor for engagement signals.'
                      : 'Send the follow-up email and schedule a check-in call within 48-72 hours.'}
                  </p>
                </div>
              )}
            </>
          )}

          {tab === 'email' && (
            <>
              <PanelSectionLabel>Suggested Follow-up Email</PanelSectionLabel>
              <PanelShell icon={Mail} label="AI-Drafted Email" tone="blue" extra={ai && !loading ? <><Clock size={10}/> Just now</> : null}>
                {loading ? <PremiumLoader label="Drafting email" compact /> :
                  ai?.error ? <p style={{ color:'var(--soft)', fontSize:13 }}>AI unavailable. Click refresh to retry.</p> :
                  ai ? <pre style={{ fontSize:12.5, color:'var(--ink)', lineHeight:1.72, whiteSpace:'pre-wrap', fontFamily:'"Outfit",sans-serif' }}>{ai.ai_followup}</pre> : null}
              </PanelShell>
              {ai && !ai.error && (
                <button onClick={copy} style={{ ...primaryBtn(), width:'100%', justifyContent:'center', display:'flex', alignItems:'center', gap:8 }}>
                  <Copy size={14}/> Copy email to clipboard
                </button>
              )}
            </>
          )}

          {tab === 'notes' && (
            <>
              <PanelSectionLabel>Internal Notes</PanelSectionLabel>
              <form onSubmit={submitNote} style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:10, padding:12, marginBottom:12 }}>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add a private note for this lead..."
                  rows={4}
                  style={{ width:'100%', resize:'vertical', border:'1px solid var(--silk)', borderRadius:8, background:'var(--cream)', padding:10, color:'var(--ink)', fontSize:12.5, fontFamily:'"Outfit",sans-serif', marginBottom:8 }}
                />
                <button disabled={saving} style={{ ...primaryBtn(), display:'inline-flex', alignItems:'center', gap:7 }}>
                  <StickyNote size={14} /> Add note
                </button>
              </form>
              <div style={{ display:'grid', gap:9 }}>
                {notes.map(note => (
                  <div key={note.id} className="interactive-surface" style={{ background:'var(--cream)', border:'1px solid var(--silk)', borderRadius:9, padding:11 }}>
                    <p style={{ fontSize:12.5, color:'var(--ink)', lineHeight:1.6 }}>{note.note}</p>
                    <span style={{ display:'block', marginTop:7, fontSize:10.5, color:'var(--pale)' }}>{formatDateTime(note.created_at)}</span>
                  </div>
                ))}
                {!notes.length && <p style={{ color:'var(--soft)', fontSize:12.5 }}>No internal notes yet.</p>}
              </div>
            </>
          )}

          {tab === 'timeline' && (
            <>
              <PanelSectionLabel>Activity Timeline</PanelSectionLabel>
              <div style={{ display:'grid', gap:10 }}>
                {activities.map(activity => (
                  <div key={activity.id} style={{ display:'grid', gridTemplateColumns:'28px 1fr', gap:10 }}>
                    <div style={{ width:28, height:28, borderRadius:8, background:'var(--warm)', color:'var(--or-400)', display:'grid', placeItems:'center' }}>
                      <History size={13} />
                    </div>
                    <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:9, padding:10 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', gap:10, marginBottom:4 }}>
                        <strong style={{ fontSize:12.5, color:'var(--charcoal)' }}>{activity.action}</strong>
                        <span style={{ fontSize:10.5, color:'var(--pale)' }}>{formatDateTime(activity.created_at)}</span>
                      </div>
                      {activity.detail && <p style={{ fontSize:12, color:'var(--mid)', lineHeight:1.5 }}>{activity.detail}</p>}
                    </div>
                  </div>
                ))}
                {!activities.length && <p style={{ color:'var(--soft)', fontSize:12.5 }}>No activity yet.</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function PanelShell({ icon: Icon, label, tone, extra, children }) {
  const isBlue = tone === 'blue'
  return (
    <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:10, overflow:'hidden', marginBottom:12 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px', borderBottom:'1px solid var(--silk)', background:'var(--warm)' }}>
        <div style={{ width:24, height:24, borderRadius:6, background:isBlue ? 'var(--bl-50)' : 'var(--or-100)', color:isBlue ? 'var(--bl-600)' : 'var(--or-500)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon size={13}/>
        </div>
        <span style={{ fontSize:10, letterSpacing:'0.16em', textTransform:'uppercase', color:isBlue ? 'var(--bl-600)' : 'var(--or-400)', fontWeight:500 }}>{label}</span>
        {extra && <span style={{ marginLeft:'auto', fontSize:10, color:'var(--pale)', display:'flex', alignItems:'center', gap:4 }}>{extra}</span>}
      </div>
      <div style={{ padding:'14px' }}>{children}</div>
    </div>
  )
}

function PanelSectionLabel({ children }) {
  return <div style={{ fontSize:9, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--soft)', fontWeight:500, margin:'0 0 8px' }}>{children}</div>
}

function PanelIconBtn({ title, onClick, children }) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{ width:30, height:30, border:'1px solid rgba(255,179,71,0.2)', borderRadius:7, background:'transparent', cursor:'pointer', color:'rgba(255,224,178,0.5)', display:'flex', alignItems:'center', justifyContent:'center' }}
      onMouseOver={e => { e.currentTarget.style.color='#FFB347'; e.currentTarget.style.borderColor='rgba(255,179,71,0.5)' }}
      onMouseOut={e => { e.currentTarget.style.color='rgba(255,224,178,0.5)'; e.currentTarget.style.borderColor='rgba(255,179,71,0.2)' }}
    >
      {children}
    </button>
  )
}

function primaryBtn() {
  return {
    padding:'9px 13px',
    border:'none',
    borderRadius:8,
    background:'var(--or-400)',
    color:'#FFF8F0',
    fontSize:12.5,
    fontWeight:500,
    fontFamily:'"Outfit",sans-serif',
    cursor:'pointer',
  }
}

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-GB', {
    day:'numeric',
    month:'short',
    hour:'2-digit',
    minute:'2-digit',
  })
}
