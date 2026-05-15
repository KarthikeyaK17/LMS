export default function StatCards({ stats }) {
  const cards = [
    { label:'All Leads',  value:stats.total,     pill:'Pipeline',    pc:'badge-new',       accent:'#F57C00' },
    { label:'New',        value:stats.new,        pill:'Awaiting',    pc:'badge-new',       accent:'#FFB347' },
    { label:'Contacted',  value:stats.contacted,  pill:'In progress', pc:'badge-contacted', accent:'#60A5FA' },
    { label:'Closed',     value:stats.closed,     pill:'Won',         pc:'badge-closed',    accent:'#4CAF50' },
  ]

  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
      {cards.map((c, i) => (
        <div key={c.label} className="interactive-surface" style={{ background:'var(--stone)', border:'1px solid var(--silk)', borderRadius:12, padding:'18px 20px', position:'relative', overflow:'hidden', animation:`fadeUp .3s ease both ${i * 0.04}s` }}>
          {/* accent stripe */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:c.accent, opacity: i===0?1:0.55 }}/>
          {/* subtle watermark number */}
          <div style={{ position:'absolute', right:-8, bottom:-12, fontFamily:'"Cormorant Garamond",serif', fontSize:72, fontWeight:300, color:'var(--silk)', opacity:0.4, lineHeight:1, pointerEvents:'none', userSelect:'none' }}>
            {c.value ?? 0}
          </div>
          <div style={{ fontSize:10, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--soft)', marginBottom:8, position:'relative' }}>
            {c.label}
          </div>
          <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:40, fontWeight:300, color:'var(--charcoal)', lineHeight:1, position:'relative' }}>
            {c.value ?? 0}
          </div>
          <span className={`${c.pc} text-xs px-2.5 py-0.5 rounded-full font-medium`} style={{ display:'inline-block', marginTop:8, fontSize:10, position:'relative' }}>
            {c.pill}
          </span>
        </div>
      ))}
    </div>
  )
}
