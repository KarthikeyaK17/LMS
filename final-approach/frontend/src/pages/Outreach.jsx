import { useEffect, useState } from 'react'
import { Copy, MailCheck, RefreshCw, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchLeads, generateAI, updateStatus } from '../utils/api'
import PremiumLoader from '../components/PremiumLoader'

export default function Outreach() {
  const [leads, setLeads] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = () => {
    setLoading(true)
    fetchLeads({ search: query, limit: 100 })
      .then(r => setLeads(r.data.leads))
      .catch(() => toast.error('Could not load outreach queue'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(load, 250)
    return () => clearTimeout(t)
  }, [query])

  const copyEmail = async (lead) => {
    setBusyId(lead.id)
    try {
      const res = await generateAI(lead.id)
      await navigator.clipboard.writeText(res.data.ai_followup)
      setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, ai_followup: res.data.ai_followup, ai_priority: res.data.ai_priority } : l))
      toast.success('Follow-up copied')
    } catch {
      toast.error('Could not copy follow-up')
    } finally {
      setBusyId(null)
    }
  }

  const markContacted = async (lead) => {
    setBusyId(lead.id)
    try {
      const res = await updateStatus(lead.id, 'Contacted')
      setLeads(prev => prev.map(l => l.id === lead.id ? res.data.lead : l))
      toast.success('Marked contacted')
    } catch {
      toast.error('Could not update status')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <header className="flex items-center justify-between px-7 py-4 flex-shrink-0 sticky top-0 z-10" style={{ background:'var(--cream)', borderBottom:'1px solid var(--silk)' }}>
        <div>
          <p style={{ fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--soft)', marginBottom:2 }}>Communication Workflow</p>
          <h1 className="font-serif" style={{ fontSize:22, fontWeight:400, color:'var(--charcoal)', letterSpacing:'0.02em' }}>Outreach Queue</h1>
        </div>
        <button onClick={load} className="flex items-center gap-1.5" style={{ padding:'8px 16px', border:'1px solid var(--silk)', borderRadius:8, background:'var(--stone)', color:'var(--ink)', fontSize:12.5, fontFamily:'"Outfit",sans-serif', cursor:'pointer' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </header>

      <div className="flex-1 p-7 fade-in">
        <div className="relative mb-5">
          <Search size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--pale)' }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search outreach by name, email, or business type..."
            style={{ width:'100%', padding:'10px 12px 10px 34px', border:'1px solid var(--silk)', borderRadius:8, background:'var(--stone)', color:'var(--charcoal)', fontSize:13, fontFamily:'"Outfit",sans-serif' }}
          />
        </div>

        {loading ? (
          <PremiumLoader label="Loading outreach queue" />
        ) : (
          <div style={{ display:'grid', gap:12 }}>
            {leads.map(lead => (
              <article key={lead.id} className="interactive-surface" style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, padding:16, display:'grid', gridTemplateColumns:'1fr 320px', gap:16 }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                    <h2 style={{ fontSize:15, color:'var(--charcoal)', fontWeight:500 }}>{lead.name}</h2>
                    <span className={`badge-${(lead.ai_priority || 'medium').toLowerCase()} px-2 py-0.5 rounded-full text-xs font-medium`}>{lead.ai_priority || 'Medium'}</span>
                    <span className={`badge-${lead.status.toLowerCase()} px-2 py-0.5 rounded-full text-xs font-medium`}>{lead.status}</span>
                  </div>
                  <p style={{ color:'var(--soft)', fontSize:12, marginBottom:8 }}>{lead.email} · {lead.business_type}</p>
                  <p style={{ color:'var(--ink)', fontSize:13, lineHeight:1.6 }}>{lead.ai_summary || lead.message}</p>
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:8 }}>
                  <button disabled={busyId === lead.id} onClick={() => copyEmail(lead)} style={btnStyle('var(--or-400)', '#FFF8F0')}>
                    <Copy size={14} /> Copy Follow-up
                  </button>
                  <button disabled={busyId === lead.id || lead.status === 'Contacted'} onClick={() => markContacted(lead)} style={btnStyle('var(--stone)', 'var(--ink)', true)}>
                    <MailCheck size={14} /> Contacted
                  </button>
                </div>
              </article>
            ))}
            {!leads.length && <div style={{ height:220, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--soft)', fontSize:13 }}>No leads in the outreach queue.</div>}
          </div>
        )}
      </div>
    </>
  )
}

function btnStyle(background, color, bordered = false) {
  return {
    display:'inline-flex',
    alignItems:'center',
    gap:7,
    padding:'9px 13px',
    borderRadius:8,
    border: bordered ? '1px solid var(--silk)' : 'none',
    background,
    color,
    fontSize:12.5,
    fontWeight:500,
    fontFamily:'"Outfit",sans-serif',
    cursor:'pointer',
  }
}
