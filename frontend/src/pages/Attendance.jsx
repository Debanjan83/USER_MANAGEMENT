import { useState, useEffect } from 'react'
import { Spinner, Toast, Pagination } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function StatusBadge({ record }) {
  if (!record) return <span className="badge bg-slate-500/10 text-slate-500 border border-slate-500/20">Not Started</span>
  if (!record.clockedOut) return <span className="badge bg-warning/10 text-warning border border-warning/20">In Progress</span>
  return <span className="badge-active">Completed</span>
}

function DurationBadge({ minutes }) {
  if (!minutes) return <span className="text-slate-600">—</span>
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return <span className="font-mono text-sm text-slate-300">{h}h {m}m</span>
}

export default function Attendance() {
  const { hasPermission } = useAuth()
  const [today,   setToday]   = useState(null)
  const [history, setHistory] = useState([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(0)
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [notes,   setNotes]   = useState('')
  const [toast,   setToast]   = useState(null)
  const [now,     setNow]     = useState(new Date())
  const canViewAll = hasPermission('attendance:view')

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [todayRes, histRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get(`/attendance/my-history?page=${page}&size=15`),
      ])
      setToday(todayRes.data)
      setHistory(histRes.data.content)
      setTotal(histRes.data.totalPages)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { loadData() }, [page])

  const handleClockIn = async () => {
    setWorking(true)
    try {
      const res = await api.post('/attendance/clock-in', { notes })
      setToday(res.data)
      setNotes('')
      showToast('Clocked in successfully! Have a productive day 🚀')
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Clock in failed', 'error')
    } finally { setWorking(false) }
  }

  const handleClockOut = async () => {
    setWorking(true)
    try {
      const res = await api.post('/attendance/clock-out')
      setToday(res.data)
      showToast('Clocked out! Great work today 👏')
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Clock out failed', 'error')
    } finally { setWorking(false) }
  }

  const fmt = (dt) => dt ? new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-8 animate-fade-up">
        <h1 className="font-display font-800 text-2xl text-white">Attendance</h1>
        <p className="text-slate-500 text-sm mt-1">Track your daily work hours</p>
      </div>

      {/* Clock widget */}
      <div className="card mb-8 animate-fade-up stagger-1 opacity-0 bg-gradient-to-br from-surface-700 to-surface-800">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Live clock */}
          <div className="text-center">
            <p className="font-mono text-5xl font-bold text-white tracking-widest">
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
            <p className="text-slate-500 text-sm mt-1 font-mono">
              {now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px h-24 bg-white/[0.06]" />

          {/* Today's status */}
          <div className="flex-1 w-full">
            <div className="flex items-center gap-3 mb-4">
              <p className="text-slate-400 text-sm">Today's Status</p>
              <StatusBadge record={today} />
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
              <div>
                <p className="text-slate-600 text-xs font-mono mb-1">CLOCK IN</p>
                <p className="text-slate-200 font-mono">{fmt(today?.clockIn)}</p>
              </div>
              <div>
                <p className="text-slate-600 text-xs font-mono mb-1">CLOCK OUT</p>
                <p className="text-slate-200 font-mono">{fmt(today?.clockOut)}</p>
              </div>
              <div>
                <p className="text-slate-600 text-xs font-mono mb-1">DURATION</p>
                <DurationBadge minutes={today?.durationMinutes} />
              </div>
            </div>

            {!today && (
              <input value={notes} onChange={e => setNotes(e.target.value)}
                className="input-field text-sm mb-3" placeholder="Optional note for today..." />
            )}

            <div className="flex gap-3">
              {!today && (
                <button onClick={handleClockIn} disabled={working}
                  className="btn-primary text-sm flex items-center gap-2">
                  {working ? <><span className="w-4 h-4 border-2 border-surface-900/30 border-t-surface-900 rounded-full animate-spin" />Clocking in...</> : '🟢 Clock In'}
                </button>
              )}
              {today && !today.clockedOut && (
                <button onClick={handleClockOut} disabled={working}
                  className="bg-warning/10 border border-warning/30 text-warning px-5 py-2.5 rounded-lg hover:bg-warning/20 transition-all text-sm flex items-center gap-2">
                  {working ? <><span className="w-4 h-4 border-2 border-warning/30 border-t-warning rounded-full animate-spin" />Clocking out...</> : '🔴 Clock Out'}
                </button>
              )}
              {today?.clockedOut && (
                <p className="text-success text-sm font-mono flex items-center gap-2">
                  ✓ Day complete — {today.durationMinutes} minutes logged
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* History table */}
      <div className="card animate-fade-up stagger-2 opacity-0 overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-white/[0.05]">
          <h2 className="font-display font-700 text-base text-white">
            {canViewAll ? 'All Records' : 'My History'}
          </h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12 gap-3">
            <Spinner /><span className="text-slate-500 text-sm">Loading...</span>
          </div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">No attendance records yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['Date', 'Employee', 'Clock In', 'Clock Out', 'Duration', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-mono text-slate-500 uppercase tracking-wider px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map(r => (
                <tr key={r.id} className="table-row">
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">
                    {new Date(r.workDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-slate-300">{r.userName}</td>
                  <td className="px-6 py-4 font-mono text-slate-300">{fmt(r.clockIn)}</td>
                  <td className="px-6 py-4 font-mono text-slate-300">{fmt(r.clockOut)}</td>
                  <td className="px-6 py-4"><DurationBadge minutes={r.durationMinutes} /></td>
                  <td className="px-6 py-4"><StatusBadge record={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && history.length > 0 && (
          <div className="px-6 py-4 border-t border-white/[0.04]">
            <Pagination page={page} totalPages={total} onChange={setPage} />
          </div>
        )}
      </div>
    </div>
  )
}
