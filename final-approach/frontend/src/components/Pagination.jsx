import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onPageChange }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const visible = pages.filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)

  const btn = (label, icon, disabled, onClick) => (
    <button
      key={label}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 4,
        padding: '6px 12px', borderRadius: 8,
        border: '1px solid var(--silk)',
        background: 'var(--stone)',
        color: disabled ? 'var(--pale)' : 'var(--ink)',
        fontSize: 12.5, fontFamily: '"Outfit",sans-serif',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      {icon} {label}
    </button>
  )

  return (
    <div className="flex items-center justify-between mt-4">
      <span style={{ fontSize: 12, color: 'var(--soft)' }}>
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        {btn('Prev', <ChevronLeft size={13} />, page === 1, () => onPageChange(page - 1))}
        {visible.map((p, i) => {
          const prev = visible[i - 1]
          return (
            <>
              {prev && p - prev > 1 && (
                <span key={`ellipsis-${p}`} style={{ color: 'var(--pale)', padding: '0 2px' }}>…</span>
              )}
              <button
                key={p}
                onClick={() => onPageChange(p)}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  border: `1px solid ${p === page ? 'var(--or-400)' : 'var(--silk)'}`,
                  background: p === page ? 'var(--or-400)' : 'var(--stone)',
                  color: p === page ? '#FFF8F0' : 'var(--ink)',
                  fontSize: 12.5, fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
                }}
              >
                {p}
              </button>
            </>
          )
        })}
        {btn('Next', <ChevronRight size={13} />, page === totalPages, () => onPageChange(page + 1))}
      </div>
    </div>
  )
}
