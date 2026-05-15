import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { CirclePlus, Search, RefreshCw, Download } from 'lucide-react'
import toast from 'react-hot-toast'

import StatCards   from '../components/StatCards'
import LeadsTable  from '../components/LeadsTable'
import LeadPanel   from '../components/LeadPanel'
import Pagination  from '../components/Pagination'
import { fetchLeads, updateStatus, updatePriority, deleteLead, fetchStats } from '../utils/api'

const FILTERS = ['All', 'New', 'Contacted', 'Closed']

export default function Dashboard() {
  const navigate = useNavigate()

  const [leads,       setLeads]       = useState([])
  const [stats,       setStats]       = useState({ total:0, new:0, contacted:0, closed:0, conversion_rate:0 })
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [filter,      setFilter]      = useState('All')
  const [page,        setPage]        = useState(1)
  const [totalPages,  setTotalPages]  = useState(1)
  const [panelLead,   setPanelLead]   = useState(null)

  const loadData = useCallback(async (q = search, f = filter, p = page) => {
    setLoading(true)
    try {
      const params = { search: q, status: f, page: p, limit: 10 }
      const [leadsRes, statsRes] = await Promise.all([fetchLeads(params), fetchStats()])
      setLeads(leadsRes.data.leads)
      setTotalPages(leadsRes.data.total_pages || 1)
      setStats(statsRes.data)
    } catch {
      toast.error('Failed to load leads')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData(search, filter, page) }, [page])

  // debounced search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); loadData(search, filter, 1) }, 350)
    return () => clearTimeout(t)
  }, [search, filter])

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus(id, status)
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
      const statsRes = await fetchStats()
      setStats(statsRes.data)
      toast.success(`Status → ${status}`)
    } catch {
      toast.error('Could not update status')
    }
  }

  const handlePriorityChange = async (id, priority) => {
    try {
      await updatePriority(id, priority)
      setLeads(prev => prev.map(l => l.id === id ? { ...l, ai_priority: priority } : l))
      const statsRes = await fetchStats()
      setStats(statsRes.data)
      toast.success(`Priority set to ${priority}`)
    } catch {
      toast.error('Could not update priority')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this lead?')) return
    try {
      await deleteLead(id)
      setLeads(prev => prev.filter(l => l.id !== id))
      const statsRes = await fetchStats()
      setStats(statsRes.data)
      toast.success('Lead removed')
    } catch {
      toast.error('Could not delete lead')
    }
  }

  const handleLeadUpdate = (updated) => {
    setLeads(prev => prev.map(l => l.id === updated.id ? { ...l, ...updated } : l))
  }

  const exportCSV = () => {
    if (!leads.length) return toast('No leads to export', { icon: '📋' })
    const headers = ['ID','Name','Email','Phone','Business','Status','Priority','Message','Created']
    const rows = leads.map(l => [
      l.id, l.name, l.email, l.phone || '', l.business_type,
      l.status, l.ai_priority || '', `"${(l.message||'').replace(/"/g,'""')}"`,
      l.created_at
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a'); a.href = url; a.download = 'leads.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported')
  }

  return (
    <>
      {/* ── Top bar ── */}
      <header
        className="flex items-center justify-between px-7 py-4 flex-shrink-0 sticky top-0 z-10"
        style={{ background: 'var(--cream)', borderBottom: '1px solid var(--silk)' }}
      >
        <div>
          <p style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--soft)', marginBottom: 2 }}>
            Lead Management
          </p>
          <h1 className="font-serif" style={{ fontSize: 22, fontWeight: 400, color: 'var(--charcoal)', letterSpacing: '0.02em' }}>
            Pipeline Overview
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Btn icon={RefreshCw} label="Refresh"  onClick={() => loadData(search, filter, page)} />
          <Btn icon={Download}  label="Export"   onClick={exportCSV} />
          <BtnGold icon={CirclePlus} label="Add Lead" onClick={() => navigate('/submit')} />
        </div>
      </header>

      <div className="flex-1 p-7 fade-in">
        <StatCards stats={stats} />

        {/* ── Toolbar ── */}
        <div className="flex items-center gap-3 mb-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={15}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--pale)' }}
            />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, or business type…"
              style={{
                width: '100%', padding: '9px 12px 9px 34px',
                border: '1px solid var(--silk)', borderRadius: 8,
                background: 'var(--stone)', color: 'var(--charcoal)',
                fontSize: 13, fontFamily: '"Outfit",sans-serif',
              }}
            />
          </div>

          {/* Filter chips */}
          <div className="flex gap-1.5">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1) }}
                style={{
                  padding: '7px 14px', borderRadius: 20,
                  border: `1px solid ${filter === f ? 'var(--charcoal)' : 'var(--silk)'}`,
                  background: filter === f ? 'var(--charcoal)' : 'var(--stone)',
                  color:      filter === f ? '#FFE0B2' : 'var(--mid)',
                  fontSize: 12, fontWeight: 500,
                  fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {f}
                {f !== 'All' && (
                  <span style={{
                    marginLeft: 6, fontSize: 10,
                    background: filter === f ? 'rgba(255,179,71,0.25)' : 'var(--warm)',
                    color: filter === f ? '#FFB347' : 'var(--soft)',
                    borderRadius: 20, padding: '1px 6px',
                  }}>
                    {f === 'New' ? stats.new : f === 'Contacted' ? stats.contacted : stats.closed}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Table ── */}
        <LeadsTable
          leads={leads}
          loading={loading}
          onStatusChange={handleStatusChange}
          onPriorityChange={handlePriorityChange}
          onDelete={handleDelete}
          onOpenPanel={setPanelLead}
        />

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>

      {/* ── AI Panel ── */}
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

function Btn({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5"
      style={{
        padding: '8px 16px', border: '1px solid var(--silk)',
        borderRadius: 8, background: 'var(--stone)',
        color: 'var(--ink)', fontSize: 12.5, fontWeight: 500,
        fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
      }}
      onMouseOver={e => e.currentTarget.style.background = 'var(--warm)'}
      onMouseOut={e  => e.currentTarget.style.background = 'var(--stone)'}
    >
      <Icon size={14} /> {label}
    </button>
  )
}

function BtnGold({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5"
      style={{
        padding: '8px 18px', border: '1px solid var(--or-400)',
        borderRadius: 8, background: 'var(--or-400)',
        color: '#FFF8F0', fontSize: 12.5, fontWeight: 500,
        fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
      }}
      onMouseOver={e => e.currentTarget.style.background = 'var(--or-500)'}
      onMouseOut={e  => e.currentTarget.style.background = 'var(--or-400)'}
    >
      <Icon size={14} /> {label}
    </button>
  )
}
