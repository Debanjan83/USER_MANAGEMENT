// Spinner
export function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6'
  return (
    <div className={`${s} border-2 border-accent/20 border-t-accent rounded-full animate-spin`} />
  )
}

// Empty state
export function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface-700 border border-white/[0.06] flex items-center justify-center text-2xl mb-4">
        {icon}
      </div>
      <p className="font-display font-600 text-slate-300 mb-1">{title}</p>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  )
}

// Toast notification
export function Toast({ message, type = 'success', onClose }) {
  const colors = {
    success: 'bg-success/10 border-success/30 text-success',
    error:   'bg-danger/10 border-danger/30 text-danger',
    info:    'bg-accent/10 border-accent/30 text-accent',
  }
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border ${colors[type]} glass shadow-glow animate-fade-up`}>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="text-current opacity-50 hover:opacity-100">✕</button>
    </div>
  )
}

// Confirm modal
export function ConfirmModal({ title, description, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-md animate-fade-up">
        <h3 className="font-display font-700 text-lg text-white mb-2">{title}</h3>
        <p className="text-slate-400 text-sm mb-6">{description}</p>
        <div className="flex justify-end gap-3">
          <button className="btn-ghost text-sm" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Pagination
export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center gap-2 mt-4">
      <button className="btn-ghost text-sm px-3 py-1.5" disabled={page === 0} onClick={() => onChange(page - 1)}>← Prev</button>
      <span className="text-sm text-slate-400 font-mono px-2">{page + 1} / {totalPages}</span>
      <button className="btn-ghost text-sm px-3 py-1.5" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next →</button>
    </div>
  )
}

// Stat card
export function StatCard({ label, value, icon, color = 'accent', delay = '' }) {
  const colors = {
    accent:  'from-accent/10 to-transparent border-accent/20 text-accent',
    success: 'from-success/10 to-transparent border-success/20 text-success',
    warning: 'from-warning/10 to-transparent border-warning/20 text-warning',
  }
  return (
    <div className={`card bg-gradient-to-br ${colors[color]} animate-fade-up opacity-0 ${delay}`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-400 font-body">{label}</p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className="font-display font-800 text-4xl text-white">{value ?? '—'}</p>
    </div>
  )
}
