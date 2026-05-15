import { useEffect, useMemo, useState } from 'react'
import { BarChart2, TrendingUp, PieChart, Target } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchLeads, fetchStats } from '../utils/api'
import PremiumLoader from '../components/PremiumLoader'

const PRI_ORDER = ['High', 'Medium', 'Low']
const STATUS_ORDER = ['New', 'Contacted', 'Closed']

export default function Analytics() {
  const [leads, setLeads] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchLeads({ limit: 100 }), fetchStats()])
      .then(([leadRes, statsRes]) => {
        setLeads(leadRes.data.leads)
        setStats(statsRes.data)
      })
      .catch(() => toast.error('Could not load analytics'))
      .finally(() => setLoading(false))
  }, [])

  const businessRows = useMemo(() => {
    const counts = leads.reduce((acc, lead) => {
      acc[lead.business_type] = (acc[lead.business_type] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [leads])

  const priorityCounts = {
    High: stats.high_priority || 0,
    Medium: stats.medium_priority || 0,
    Low: stats.low_priority || 0,
  }
  const statusCounts = {
    New: stats.new || 0,
    Contacted: stats.contacted || 0,
    Closed: stats.closed || 0,
  }

  return (
    <>
      <Header />
      <div className="flex-1 p-7 fade-in">
        {loading ? (
          <PremiumLoader label="Loading analytics" />
        ) : (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:22 }}>
              <Metric icon={Target} label="Conversion" value={`${stats.conversion_rate || 0}%`} hint="Closed / total leads" />
              <Metric icon={TrendingUp} label="This Week" value={stats.this_week || 0} hint="New inbound leads" />
              <Metric icon={BarChart2} label="AI Ready" value={stats.ai_generated || 0} hint="Leads with follow-up copy" />
              <Metric icon={PieChart} label="High Priority" value={stats.high_priority || 0} hint="Needs fast action" />
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1.1fr 1fr', gap:18 }}>
              <Panel title="Status Breakdown">
                {STATUS_ORDER.map(status => (
                  <Bar key={status} label={status} value={statusCounts[status]} total={stats.total || 1} color={status === 'Closed' ? '#639922' : status === 'Contacted' ? '#60A5FA' : '#F57C00'} />
                ))}
              </Panel>

              <Panel title="Priority Mix">
                {PRI_ORDER.map(priority => (
                  <Bar key={priority} label={priority} value={priorityCounts[priority]} total={stats.total || 1} color={priority === 'High' ? '#F57C00' : priority === 'Medium' ? '#60A5FA' : '#639922'} />
                ))}
              </Panel>

              <Panel title="Top Business Types">
                {businessRows.length ? businessRows.map(([label, value]) => (
                  <Bar key={label} label={label} value={value} total={leads.length || 1} color="#FFB347" />
                )) : <EmptyState text="No business type data yet." compact />}
              </Panel>

              <Panel title="Recommended Focus">
                <div style={{ display:'grid', gap:10 }}>
                  <Insight label="Fast follow-up" value={`${stats.high_priority || 0} high priority leads`} />
                  <Insight label="Pipeline work" value={`${stats.new || 0} new leads awaiting contact`} />
                  <Insight label="Win tracking" value={`${stats.closed || 0} closed leads captured`} />
                </div>
              </Panel>
            </div>
          </>
        )}
      </div>
    </>
  )
}

function Header() {
  return (
    <header className="flex items-center justify-between px-7 py-4 flex-shrink-0 sticky top-0 z-10" style={{ background:'var(--cream)', borderBottom:'1px solid var(--silk)' }}>
      <div>
        <p style={{ fontSize:10, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--soft)', marginBottom:2 }}>Pipeline Intelligence</p>
        <h1 className="font-serif" style={{ fontSize:22, fontWeight:400, color:'var(--charcoal)', letterSpacing:'0.02em' }}>Analytics</h1>
      </div>
    </header>
  )
}

function Metric({ icon: Icon, label, value, hint }) {
  return (
    <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, padding:'17px 18px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
        <span style={{ fontSize:10, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--soft)' }}>{label}</span>
        <Icon size={16} style={{ color:'var(--or-400)' }} />
      </div>
      <div className="font-serif" style={{ fontSize:38, lineHeight:1, color:'var(--charcoal)' }}>{value}</div>
      <div style={{ fontSize:11, color:'var(--pale)', marginTop:7 }}>{hint}</div>
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <section className="interactive-surface" style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, padding:18 }}>
      <h2 style={{ fontSize:11, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--soft)', fontWeight:500, marginBottom:14 }}>{title}</h2>
      {children}
    </section>
  )
}

function Bar({ label, value, total, color }) {
  const pct = Math.round((value / total) * 100)
  return (
    <div style={{ marginBottom:14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12.5, color:'var(--ink)', marginBottom:6 }}>
        <span>{label}</span><span>{value}</span>
      </div>
      <div style={{ height:8, background:'var(--warm)', borderRadius:99, overflow:'hidden' }}>
        <div style={{ width:`${pct}%`, height:'100%', background:color, borderRadius:99 }} />
      </div>
    </div>
  )
}

function Insight({ label, value }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', padding:'11px 12px', border:'1px solid var(--silk)', borderRadius:9, background:'var(--cream)' }}>
      <span style={{ color:'var(--soft)', fontSize:12 }}>{label}</span>
      <span style={{ color:'var(--charcoal)', fontWeight:500, fontSize:12 }}>{value}</span>
    </div>
  )
}

function EmptyState({ text, compact }) {
  return <div style={{ height:compact ? 'auto' : 260, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--soft)', fontSize:13 }}>{text}</div>
}
