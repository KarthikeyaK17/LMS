import { Trash2, Sparkles, ChevronUp, ChevronDown } from 'lucide-react'
import PremiumLoader from './PremiumLoader'

const PRI = {
  High:   { dot: '#F57C00', badge: 'badge-high'   },
  Medium: { dot: '#60A5FA', badge: 'badge-medium'  },
  Low:    { dot: '#639922', badge: 'badge-low'     },
}

export default function LeadsTable({ leads, onStatusChange, onPriorityChange, onDelete, onOpenPanel, loading }) {
  if (loading) {
    return (
      <PremiumLoader label="Loading leads" />
    )
  }
  if (!leads.length) {
    return (
      <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, height:260, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
        <div style={{ fontSize:38, opacity:.15, marginBottom:10 }}>📋</div>
        <p style={{ color:'var(--pale)', fontSize:13 }}>No leads found. Add your first one!</p>
      </div>
    )
  }

  return (
    <div style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, overflow:'hidden' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', tableLayout:'fixed' }}>
        <colgroup>
          <col style={{width:'21%'}}/>
          <col style={{width:'13%'}}/>
          <col style={{width:'24%'}}/>
          <col style={{width:'13%'}}/>
          <col style={{width:'13%'}}/>
          <col style={{width:'16%'}}/>
        </colgroup>
        <thead>
          <tr style={{ background:'var(--warm)', borderBottom:'1px solid var(--silk)' }}>
            {['Lead','Business','Inquiry','Status','Priority','Actions'].map(h => (
              <th key={h} style={{ padding:'11px 14px', textAlign:'left', fontSize:10, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--soft)', fontWeight:500 }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr key={lead.id} className="lead-row" style={{ borderBottom:'1px solid rgba(232,213,184,0.35)', animation:`fadeUp .25s ease both ${Math.min(lead.id, 8) * 0.025}s` }}>
              {/* Lead */}
              <td style={{ padding:'13px 14px' }}>
                <div style={{ fontWeight:500, fontSize:13, color:'var(--charcoal)' }}>{lead.name}</div>
                <div style={{ fontSize:11, color:'var(--soft)', marginTop:1 }}>{lead.email}</div>
                {lead.phone && <div style={{ fontSize:10, color:'var(--pale)', marginTop:1 }}>{lead.phone}</div>}
              </td>
              {/* Business */}
              <td style={{ padding:'13px 14px' }}>
                <span style={{ display:'inline-block', fontSize:11, padding:'3px 9px', borderRadius:20, background:'var(--warm)', color:'var(--mid)', border:'1px solid var(--silk)' }}>
                  {lead.business_type}
                </span>
              </td>
              {/* Message */}
              <td style={{ padding:'13px 14px', color:'var(--mid)', fontSize:12, lineHeight:1.5 }}>
                {(lead.message||'').length > 62 ? lead.message.slice(0,62)+'…' : lead.message}
              </td>
              {/* Status */}
              <td style={{ padding:'13px 14px' }}>
                <select
                  value={lead.status}
                  onChange={e => onStatusChange(lead.id, e.target.value)}
                  style={{ border:'1px solid var(--silk)', borderRadius:8, padding:'5px 8px', fontSize:12, background:'var(--stone)', color:'var(--charcoal)', fontFamily:'"Outfit",sans-serif', cursor:'pointer' }}
                >
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Closed</option>
                </select>
              </td>
              {/* Priority */}
              <td style={{ padding:'13px 14px' }}>
                <select
                  value={lead.ai_priority || 'Medium'}
                  onChange={e => onPriorityChange(lead.id, e.target.value)}
                  className={PRI[lead.ai_priority || 'Medium']?.badge}
                  title="Set lead priority"
                  style={{
                    border:'1px solid var(--silk)', borderRadius:8,
                    padding:'5px 8px', fontSize:12,
                    fontFamily:'"Outfit",sans-serif', cursor:'pointer',
                    fontWeight:500,
                  }}
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </td>
              {/* Actions */}
              <td style={{ padding:'13px 14px' }}>
                <div style={{ display:'flex', gap:6 }}>
                  <ActionBtn
                    title="AI analysis & follow-up"
                    onClick={() => onOpenPanel(lead)}
                    hoverStyle={{ background:'var(--or-100)', color:'var(--or-500)', borderColor:'var(--or-200)' }}
                  >
                    <Sparkles size={13}/>
                    <span style={{ fontSize:11, marginLeft:3 }}>AI</span>
                  </ActionBtn>
                  <ActionBtn
                    title="Delete lead"
                    onClick={() => onDelete(lead.id)}
                    hoverStyle={{ background:'#FCEBEB', color:'#A32D2D', borderColor:'#F09595' }}
                  >
                    <Trash2 size={13}/>
                  </ActionBtn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ActionBtn({ title, onClick, hoverStyle, children }) {
  const base = { border:'1px solid var(--silk)', borderRadius:7, background:'transparent', cursor:'pointer', color:'var(--mid)', display:'flex', alignItems:'center', justifyContent:'center', padding:'5px 9px', transition:'all 0.15s' }
  return (
    <button
      title={title}
      onClick={onClick}
      style={base}
      onMouseOver={e => Object.assign(e.currentTarget.style, hoverStyle)}
      onMouseOut={e  => Object.assign(e.currentTarget.style, { background:'transparent', color:'var(--mid)', borderColor:'var(--silk)' })}
    >
      {children}
    </button>
  )
}
