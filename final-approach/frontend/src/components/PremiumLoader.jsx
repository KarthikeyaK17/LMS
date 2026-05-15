export default function PremiumLoader({ label = 'Loading workspace', compact = false }) {
  return (
    <div className={compact ? 'premium-loader compact' : 'premium-loader'}>
      <div className="loader-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="loader-copy">
        <strong>LeadManagement System (LMS)</strong>
        <small>{label}</small>
      </div>
    </div>
  )
}
