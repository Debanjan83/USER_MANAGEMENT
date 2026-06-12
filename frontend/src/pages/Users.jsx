import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { Spinner, EmptyState, ConfirmModal, Pagination, Toast } from '../components/UI'
import api from '../api/axios'

function UserModal({ user, roles, onSave, onClose }) {
  const isEdit = !!user
  const [form, setForm] = useState({
    name:     user?.name   ?? '',
    email:    user?.email  ?? '',
    password: '',
    status:   user?.status ?? 'ACTIVE',
    roleId:   user?.roleId ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const payload = { ...form, roleId: form.roleId || null }
      if (isEdit && !payload.password) delete payload.password
      await onSave(payload)
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="card w-full max-w-lg animate-fade-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-700 text-lg text-white">{isEdit ? 'Edit User' : 'Add User'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors text-xl leading-none">x</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
              <input name="name" value={form.name} onChange={handle} className="input-field" placeholder="Jane Doe" required />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} className="input-field"
                placeholder="jane@example.com" required={!isEdit} readOnly={isEdit} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Password {isEdit && <span className="text-slate-600">(blank = keep)</span>}
              </label>
              <input name="password" type="password" value={form.password} onChange={handle}
                className="input-field" placeholder="Password123@" required={!isEdit} />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Status</label>
              <select name="status" value={form.status} onChange={handle} className="input-field">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Role</label>
            <select name="roleId" value={form.roleId} onChange={handle} className="input-field">
              <option value="">Select role...</option>
              {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          {error && <div className="px-4 py-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">{error}</div>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm flex items-center gap-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-surface-900/30 border-t-surface-900 rounded-full animate-spin" />{isEdit ? 'Saving...' : 'Creating...'}</>
                : isEdit ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Users() {
  const { hasPermission } = useAuth()
  const [users,    setUsers]    = useState([])
  const [roles,    setRoles]    = useState([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(0)
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)
  const [confirm,  setConfirm]  = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast,    setToast]    = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/users?search=${encodeURIComponent(search)}&page=${page}&size=10`)
      setUsers(data.content); setTotal(data.totalPages)
    } catch { } finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { api.get('/roles').then(r => setRoles(r.data)).catch(() => {}) }, [])

  const handleSave = async (payload) => {
    if (modal === 'add') { await api.post('/users', payload); showToast('User created successfully') }
    else { await api.put(`/users/${modal.id}`, payload); showToast('User updated successfully') }
    setModal(null); load()
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/users/${confirm.id}`)
      showToast('User deleted', 'info'); setConfirm(null); load()
    } catch (err) { showToast(err.response?.data?.message || 'Delete failed', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirm && (
        <ConfirmModal title="Delete User"
          description={`Delete "${confirm.name}"? This cannot be undone.`}
          onConfirm={handleDelete} onCancel={() => setConfirm(null)} loading={deleting} />
      )}
      {modal && <UserModal user={modal === 'add' ? null : modal} roles={roles} onSave={handleSave} onClose={() => setModal(null)} />}

      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="font-display font-800 text-2xl text-white">Users</h1>
          <p className="text-slate-500 text-sm mt-1">Manage all registered users</p>
        </div>
        {hasPermission('user:create') && (
          <button className="btn-primary text-sm flex items-center gap-2" onClick={() => setModal('add')}>
            <span className="text-lg leading-none">+</span> Add User
          </button>
        )}
      </div>

      <div className="card mb-6 animate-fade-up stagger-1 opacity-0">
        <input className="input-field" placeholder="Search by name or email..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} />
      </div>

      <div className="card animate-fade-up stagger-2 opacity-0 overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3">
            <Spinner /><span className="text-slate-500 text-sm">Loading users...</span>
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon="👤" title="No users found" description={search ? 'Try a different search term' : 'Add your first user'} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-mono text-slate-500 uppercase tracking-wider px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="table-row">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/30 to-cyan-700/30 border border-accent/20 flex items-center justify-center text-xs font-display font-600 text-accent shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-slate-200 font-medium">{u.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {u.roleName ? <span className="badge-role">{u.roleName}</span> : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={u.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}>{u.status}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {hasPermission('user:update') && (
                        <button onClick={() => setModal(u)}
                          className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-accent hover:border-accent/30 transition-all text-xs">
                          Edit
                        </button>
                      )}
                      {hasPermission('user:delete') && (
                        <button onClick={() => setConfirm(u)} className="btn-danger py-1.5 text-xs">Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && users.length > 0 && (
          <div className="px-6 py-4 border-t border-white/[0.04]">
            <Pagination page={page} totalPages={total} onChange={setPage} />
          </div>
        )}
      </div>
    </div>
  )
}
