import { useEffect, useState } from 'react'
import { CalendarClock, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import PremiumLoader from '../components/PremiumLoader'
import LeadPanel from '../components/LeadPanel'
import { fetchLeads, updateStatus, fetchStats } from '../utils/api'

const STATUSES = [
  { key: 'New', label: 'New', accent: '#F57C00' },
  { key: 'Contacted', label: 'Contacted', accent: '#60A5FA' },
  { key: 'Closed', label: 'Closed', accent: '#639922' },
]

export default function Pipeline() {
  const [leads, setLeads] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [panelLead, setPanelLead] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([fetchLeads({ limit: 100 }), fetchStats()])
      .then(([leadRes, statsRes]) => {
        setLeads(leadRes.data.leads)
        setStats(statsRes.data)
      })
      .catch(() => toast.error('Could not load pipeline'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const moveLead = async (lead, status) => {
    if (lead.status === status) return
    try {
      const res = await updateStatus(lead.id, status)
      setLeads(prev => prev.map(item => item.id === lead.id ? res.data.lead : item))
      toast.success(`Moved to ${status}`)
    } catch {
      toast.error('Could not move lead')
    }
  }

  const handleLeadUpdate = (updated) => {
    setLeads(prev => prev.map(l => l.id === updated.id ? { ...l, ...updated } : l))
  }

  return (
    <>
      <header className="flex items-center justify-between px-7 py-4 flex-shrink-0 sticky top-0 z-10" style={{ background:'var(--cream)', borderBottom:'1px solid var(--silk)' }}>
        <div>
          <p style={{ fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--soft)', marginBottom:2 }}>Workflow Board</p>
          <h1 className="font-serif" style={{ fontSize:22, fontWeight:400, color:'var(--charcoal)', letterSpacing:'0.02em' }}>Pipeline</h1>
        </div>
        <div style={{ display:'flex', gap:10, color:'var(--soft)', fontSize:12 }}>
          <span>{stats.followups_due || 0} follow-ups due</span>
          <span>{stats.scheduled_followups || 0} scheduled</span>
        </div>
      </header>

      <div className="flex-1 p-7 fade-in">
        {loading ? (
          <PremiumLoader label="Loading pipeline board" />
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0, 1fr))', gap:16 }}>
            {STATUSES.map(column => {
              const columnLeads = leads.filter(lead => lead.status === column.key)
              return (
                <section key={column.key} className="interactive-surface" style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, overflow:'hidden', minHeight:520 }}>
                  <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--silk)', background:'var(--warm)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ width:8, height:8, borderRadius:'50%', background:column.accent }} />
                      <h2 style={{ fontSize:12, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--mid)', fontWeight:600 }}>{column.label}</h2>
                    </div>
                    <span style={{ fontSize:11, color:'var(--soft)' }}>{columnLeads.length}</span>
                  </div>
                  <div style={{ padding:12, display:'grid', gap:10 }}>
                    {columnLeads.map(lead => (
                      <PipelineCard key={lead.id} lead={lead} onOpen={() => setPanelLead(lead)} onMove={status => moveLead(lead, status)} />
                    ))}
                    {!columnLeads.length && (
                      <div style={{ height:160, display:'grid', placeItems:'center', color:'var(--pale)', fontSize:12 }}>No leads here yet.</div>
                    )}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </div>

      {panelLead && (
        <LeadPanel
          lead={panelLead}
          onClose={() => setPanelLead(null)}
          onLeadUpdate={handleLeadUpdate}
        />
      )}
    </>
  )
}

function PipelineCard({ lead, onOpen, onMove }) {
  const due = lead.next_followup_at ? new Date(lead.next_followup_at).toLocaleDateString('en-GB', { day:'numeric', month:'short' }) : null
  return (
    <article className="interactive-surface" style={{ background:'var(--cream)', border:'1px solid var(--silk)', borderRadius:10, padding:13 }}>
      <div style={{ display:'flex', justifyContent:'space-between', gap:10, marginBottom:8 }}>
        <div>
          <h3 style={{ fontSize:13.5, color:'var(--charcoal)', fontWeight:600 }}>{lead.name}</h3>
          <p style={{ fontSize:11, color:'var(--soft)', marginTop:2 }}>{lead.business_type}</p>
        </div>
        <span className={`badge-${(lead.ai_priority || 'medium').toLowerCase()} px-2 py-0.5 rounded-full text-xs font-medium`} style={{ height:22 }}>{lead.ai_priority || 'Medium'}</span>
      </div>
      <p style={{ fontSize:12, color:'var(--mid)', lineHeight:1.5, marginBottom:10 }}>
        {(lead.message || '').length > 92 ? `${lead.message.slice(0, 92)}...` : lead.message}
      </p>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
        <button onClick={onOpen} style={smallBtn('#F57C00', '#FFF8F0')}>
          <Sparkles size={13} /> Details
        </button>
        {due && (
          <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, color:'var(--soft)' }}>
            <CalendarClock size={12} /> {due}
          </span>
        )}
      </div>
      <div style={{ display:'flex', gap:6, marginTop:10 }}>
        {STATUSES.filter(s => s.key !== lead.status).map(status => (
          <button key={status.key} onClick={() => onMove(status.key)} style={smallBtn('var(--stone)', 'var(--ink)', true)}>
            {status.label}
          </button>
        ))}
      </div>
    </article>
  )
}

function smallBtn(background, color, bordered = false) {
  return {
    display:'inline-flex',
    alignItems:'center',
    justifyContent:'center',
    gap:5,
    padding:'6px 9px',
    borderRadius:7,
    border: bordered ? '1px solid var(--silk)' : 'none',
    background,
    color,
    fontSize:11.5,
    fontFamily:'"Outfit",sans-serif',
    cursor:'pointer',
  }
}
