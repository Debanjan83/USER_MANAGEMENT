import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { Spinner, Toast, ConfirmModal } from '../components/UI'
import api from '../api/axios'

const STATUSES  = ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']
const STATUS_META = {
  TODO:        { label: 'To Do',       color: 'text-slate-400  border-slate-600/40  bg-slate-500/5',  dot: 'bg-slate-500' },
  IN_PROGRESS: { label: 'In Progress', color: 'text-warning    border-warning/30    bg-warning/5',    dot: 'bg-warning' },
  DONE:        { label: 'Done',        color: 'text-success    border-success/30    bg-success/5',    dot: 'bg-success' },
  CANCELLED:   { label: 'Cancelled',   color: 'text-slate-600  border-slate-700/40  bg-slate-800/50', dot: 'bg-slate-600' },
}
const PRIORITY_META = {
  LOW:    { label: 'Low',    color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  MEDIUM: { label: 'Medium', color: 'text-warning   bg-warning/10  border-warning/20' },
  HIGH:   { label: 'High',   color: 'text-danger    bg-danger/10   border-danger/20' },
}

function TaskModal({ task, users, onSave, onClose }) {
  const isEdit = !!task
  const [form, setForm] = useState({
    title:       task?.title       ?? '',
    description: task?.description ?? '',
    assignedToId: task?.assignedToId ?? '',
    status:      task?.status      ?? 'TODO',
    priority:    task?.priority    ?? 'MEDIUM',
    dueDate:     task?.dueDate     ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await onSave({ ...form, assignedToId: form.assignedToId || null })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="card w-full max-w-lg animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-700 text-lg text-white">{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-xl">×</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Title *</label>
            <input name="title" value={form.title} onChange={handle} required className="input-field" placeholder="Task title" />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Description</label>
            <textarea name="description" value={form.description} onChange={handle} rows={3}
              className="input-field resize-none" placeholder="Optional details..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Assign To</label>
              <select name="assignedToId" value={form.assignedToId} onChange={handle} className="input-field">
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Priority</label>
              <select name="priority" value={form.priority} onChange={handle} className="input-field">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {isEdit && (
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Status</label>
                <select name="status" value={form.status} onChange={handle} className="input-field">
                  {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Due Date</label>
              <input name="dueDate" type="date" value={form.dueDate} onChange={handle} className="input-field" />
            </div>
          </div>
          {error && <div className="px-4 py-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">{error}</div>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm flex items-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-surface-900/30 border-t-surface-900 rounded-full animate-spin" />Saving...</> : isEdit ? 'Save' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function TaskCard({ task, canEdit, canDelete, onEdit, onDelete, onStatusChange }) {
  const p = PRIORITY_META[task.priority]
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE'

  return (
    <div className="bg-surface-700/60 border border-white/[0.06] rounded-xl p-4 hover:border-white/10 transition-all">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-slate-200 text-sm font-medium leading-snug">{task.title}</p>
        <span className={`badge text-xs shrink-0 ${p.color}`}>{p.label}</span>
      </div>
      {task.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>
      )}
      <div className="space-y-1.5 text-xs text-slate-500">
        {task.assignedToName && (
          <div className="flex items-center gap-1.5">
            <span>👤</span> <span className="text-slate-400">{task.assignedToName}</span>
          </div>
        )}
        {task.dueDate && (
          <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-danger' : ''}`}>
            <span>📅</span>
            <span>{new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
            {isOverdue && <span className="text-danger font-mono">overdue</span>}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span>✍️</span> <span>{task.assignedByName}</span>
        </div>
      </div>
      {(canEdit || canDelete) && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-white/[0.04]">
          {canEdit && (
            <>
              <select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
                className="flex-1 bg-surface-600 border border-white/[0.08] rounded-lg px-2 py-1 text-xs text-slate-400 focus:outline-none focus:border-accent/30">
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
              </select>
              <button onClick={() => onEdit(task)}
                className="px-2 py-1 rounded-lg border border-white/10 text-slate-400 hover:text-accent hover:border-accent/30 transition-all text-xs">
                Edit
              </button>
            </>
          )}
          {canDelete && (
            <button onClick={() => onDelete(task)} className="btn-danger py-1 text-xs px-2">Del</button>
          )}
        </div>
      )}
    </div>
  )
}

export default function Tasks() {
  const { hasPermission } = useAuth()
  const [tasks,   setTasks]   = useState([])
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [deleting,setDeleting]= useState(false)
  const [toast,   setToast]   = useState(null)
  const [filter,  setFilter]  = useState('mine') // 'mine' | 'all'

  const canCreate = hasPermission('task:create')
  const canEdit   = hasPermission('task:update')
  const canDelete = hasPermission('task:delete')

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500) }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const endpoint = filter === 'all' ? '/tasks?size=200' : '/tasks/mine?size=200'
      const { data } = await api.get(endpoint)
      setTasks(data.content)
    } catch { } finally { setLoading(false) }
  }, [filter])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (hasPermission('user:read')) {
      api.get('/users?size=100').then(r => setUsers(r.data.content)).catch(() => {})
    }
  }, [])

  const handleSave = async (payload) => {
    if (modal === 'add') { await api.post('/tasks', payload); showToast('Task created') }
    else { await api.put(`/tasks/${modal.id}`, payload); showToast('Task updated') }
    setModal(null); load()
  }

  const handleStatusChange = async (id, status) => {
    await api.put(`/tasks/${id}`, { status }).catch(() => {})
    load()
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await api.delete(`/tasks/${confirm.id}`); showToast('Task deleted', 'info'); setConfirm(null); load() }
    catch (err) { showToast(err.response?.data?.message || 'Failed', 'error') }
    finally { setDeleting(false) }
  }

  const tasksByStatus = (status) => tasks.filter(t => t.status === status)

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {toast   && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirm && <ConfirmModal title="Delete Task" description={`Delete "${confirm.title}"?`}
        onConfirm={handleDelete} onCancel={() => setConfirm(null)} loading={deleting} />}
      {modal && <TaskModal task={modal === 'add' ? null : modal} users={users}
        onSave={handleSave} onClose={() => setModal(null)} />}

      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="font-display font-800 text-2xl text-white">Tasks</h1>
          <p className="text-slate-500 text-sm mt-1">Track and manage work assignments</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-surface-700 border border-white/[0.06] rounded-xl p-1 text-sm">
            {['mine','all'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg transition-all capitalize ${filter === f ? 'bg-accent/10 text-accent border border-accent/20' : 'text-slate-500 hover:text-slate-300'}`}>
                {f === 'mine' ? 'My Tasks' : 'All Tasks'}
              </button>
            ))}
          </div>
          {canCreate && (
            <button className="btn-primary text-sm flex items-center gap-2" onClick={() => setModal('add')}>
              <span className="text-lg leading-none">+</span> New Task
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 gap-3">
          <Spinner /><span className="text-slate-500 text-sm">Loading tasks...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {STATUSES.map(status => {
            const meta  = STATUS_META[status]
            const items = tasksByStatus(status)
            return (
              <div key={status} className="flex flex-col">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border mb-3 ${meta.color}`}>
                  <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                  <span className="text-xs font-mono font-medium uppercase tracking-wider">{meta.label}</span>
                  <span className="ml-auto font-mono text-xs opacity-60">{items.length}</span>
                </div>
                <div className="flex flex-col gap-3 min-h-[120px]">
                  {items.length === 0 ? (
                    <div className="flex items-center justify-center h-20 border border-dashed border-white/[0.06] rounded-xl">
                      <span className="text-xs text-slate-700">Empty</span>
                    </div>
                  ) : items.map(task => (
                    <TaskCard key={task.id} task={task}
                      canEdit={canEdit} canDelete={canDelete}
                      onEdit={setModal} onDelete={setConfirm}
                      onStatusChange={handleStatusChange} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
