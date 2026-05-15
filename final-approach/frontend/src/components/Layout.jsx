import { Outlet, NavLink } from 'react-router-dom'
import { LayoutDashboard, CirclePlus, BarChart2, Mail, Zap, KanbanSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchStats } from '../utils/api'
import PremiumLoader from './PremiumLoader'

export default function Layout() {
  const [stats, setStats] = useState({ total: 0, new: 0, conversion_rate: 0 })
  const [pulse, setPulse] = useState(false)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const load = () => fetchStats().then(r => setStats(r.data)).catch(() => {})
    load()
    const t = setInterval(() => { load(); setPulse(true); setTimeout(() => setPulse(false), 600) }, 30000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--cream)' }}>
      {booting && (
        <div style={{ position:'fixed', inset:0, zIndex:100, background:'var(--cream)', display:'grid', placeItems:'center', padding:32 }}>
          <div style={{ width:'min(560px, 92vw)' }}>
            <PremiumLoader label="Preparing lead workspace" />
          </div>
        </div>
      )}
      <aside style={{ width: 268, background: 'var(--charcoal)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>

        {/* Logo */}
        <div style={{ padding: '26px 20px 20px', borderBottom: '1px solid rgba(255,179,71,0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 7 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#F57C00,#FFB347)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={16} color="#1A1208" fill="#1A1208" />
            </div>
            <span style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 16, fontWeight: 300, color: '#FFE0B2', letterSpacing: '0.01em', lineHeight: 1.1 }}>
              LeadManagement System (LMS)
            </span>
          </div>
          <div style={{ fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,179,71,0.38)', paddingLeft: 41 }}>
            Lead Management
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          <NavSec>Workspace</NavSec>
          {[
            { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { to: '/pipeline',  icon: KanbanSquare,     label: 'Pipeline'  },
            { to: '/submit',    icon: CirclePlus,       label: 'New Lead'  },
            { to: '/analytics', icon: BarChart2,        label: 'Analytics' },
            { to: '/outreach',  icon: Mail,             label: 'Outreach'  },
          ].map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
              {({ isActive }) => (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8, marginBottom: 2,
                  background: isActive ? 'rgba(255,179,71,0.13)' : 'transparent',
                  color:      isActive ? '#FFB347' : 'rgba(255,240,220,0.45)',
                  fontWeight: isActive ? 500 : 400,
                  fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                }}>
                  <Icon size={15} />{label}
                </div>
              )}
            </NavLink>
          ))}

          <NavSec>AI Workflow</NavSec>
          <div style={{ padding:'8px 12px', fontSize:11, lineHeight:1.5, color:'rgba(255,240,220,0.28)' }}>
            Local fallback scoring is active when no API key is configured.
          </div>
        </nav>

        {/* Stats */}
        <div style={{ padding: '16px 20px 24px', borderTop: '1px solid rgba(255,179,71,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: pulse ? '#4CAF50' : '#FFB347', display: 'inline-block', transition: 'all 0.3s', boxShadow: pulse ? '0 0 0 3px rgba(76,175,80,0.28)' : 'none' }} />
            <span style={{ fontSize: 9, color: 'rgba(255,179,71,0.38)', letterSpacing: '0.1em' }}>LIVE</span>
          </div>
          <SbStat label="Total Leads"     value={stats.total}                 sz={34} />
          <div style={{marginTop:13}}><SbStat label="Pending Review"  value={stats.new ?? 0}              sz={22} col="#FFB347" /></div>
          <div style={{marginTop:10}}><SbStat label="Conversion Rate" value={`${stats.conversion_rate ?? 0}%`} sz={20} col="rgba(255,224,178,0.55)" /></div>
        </div>
      </aside>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  )
}

function NavSec({ children }) {
  return <div style={{ fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,179,71,0.3)', padding: '14px 12px 6px' }}>{children}</div>
}
function SbStat({ label, value, sz, col = '#FFE0B2' }) {
  return (
    <div>
      <div style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,179,71,0.35)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: sz, fontWeight: 300, color: col, lineHeight: 1 }}>{value}</div>
    </div>
  )
}
