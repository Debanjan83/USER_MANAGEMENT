import { useState, useEffect, useCallback } from 'react'
import { Spinner, EmptyState, ConfirmModal, Toast } from '../components/UI'
import api from '../api/axios'

function RoleModal({ role, allPermissions, onSave, onClose }) {
  const isEdit = !!role
  const [form, setForm] = useState({
    name:          role?.name        ?? '',
    description:   role?.description ?? '',
    permissionIds: role?.permissions?.map(p => p.id) ?? [],
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const toggle = (id) => setForm(f => ({
    ...f,
    permissionIds: f.permissionIds.includes(id)
      ? f.permissionIds.filter(x => x !== id)
      : [...f.permissionIds, id],
  }))

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try { await onSave(form) }
    catch (err) { setError(err.response?.data?.message || 'Operation failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="card w-full max-w-lg animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-700 text-lg text-white">{isEdit ? 'Edit Role' : 'New Role'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors text-xl leading-none">x</button>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Role Name</label>
            <input name="name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
              className="input-field" placeholder="e.g. Editor" required />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Description</label>
            <input name="description" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))}
              className="input-field" placeholder="What can this role do?" />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-3 uppercase tracking-wider">Permissions</label>
            <div className="grid grid-cols-1 gap-2">
              {allPermissions.map(p => (
                <label key={p.id} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all
                  ${form.permissionIds.includes(p.id)
                    ? 'border-accent/30 bg-accent/5'
                    : 'border-white/[0.06] hover:border-white/10 bg-surface-700/30'}`}>
                  <input type="checkbox" checked={form.permissionIds.includes(p.id)} onChange={() => toggle(p.id)}
                    className="mt-0.5 accent-cyan-400" />
                  <div>
                    <p className="text-sm font-mono text-slate-200">{p.name}</p>
                    {p.description && <p className="text-xs text-slate-500 mt-0.5">{p.description}</p>}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {error && <div className="px-4 py-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">{error}</div>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm flex items-center gap-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-surface-900/30 border-t-surface-900 rounded-full animate-spin" />{isEdit ? 'Saving...' : 'Creating...'}</>
                : isEdit ? 'Save Changes' : 'Create Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Roles() {
  const [roles,      setRoles]      = useState([])
  const [allPerms,   setAllPerms]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(null)
  const [confirm,    setConfirm]    = useState(null)
  const [deleting,   setDeleting]   = useState(false)
  const [toast,      setToast]      = useState(null)
  const [expanded,   setExpanded]   = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [rolesRes, permsRes] = await Promise.all([api.get('/roles'), api.get('/permissions')])
      setRoles(rolesRes.data); setAllPerms(permsRes.data)
    } catch { } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async (payload) => {
    if (modal === 'add') { await api.post('/roles', payload); showToast('Role created') }
    else { await api.put(`/roles/${modal.id}`, payload); showToast('Role updated') }
    setModal(null); load()
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/roles/${confirm.id}`)
      showToast('Role deleted', 'info'); setConfirm(null); load()
    } catch (err) { showToast(err.response?.data?.message || 'Delete failed', 'error') }
    finally { setDeleting(false) }
  }

  const roleColors = { Admin: 'text-danger border-danger/20 bg-danger/5', Manager: 'text-warning border-warning/20 bg-warning/5', Viewer: 'text-success border-success/20 bg-success/5' }
  const defaultColor = 'text-accent border-accent/20 bg-accent/5'

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {confirm && (
        <ConfirmModal title="Delete Role" description={`Delete role "${confirm.name}"? Users with this role will lose it.`}
          onConfirm={handleDelete} onCancel={() => setConfirm(null)} loading={deleting} />
      )}
      {modal && (
        <RoleModal role={modal === 'add' ? null : modal} allPermissions={allPerms}
          onSave={handleSave} onClose={() => setModal(null)} />
      )}

      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="font-display font-800 text-2xl text-white">Roles & Permissions</h1>
          <p className="text-slate-500 text-sm mt-1">Define access levels for your organization</p>
        </div>
        <button className="btn-primary text-sm flex items-center gap-2" onClick={() => setModal('add')}>
          <span className="text-lg leading-none">+</span> New Role
        </button>
      </div>

      {/* All permissions reference */}
      <div className="card mb-6 animate-fade-up stagger-1 opacity-0">
        <h2 className="font-display font-600 text-sm text-slate-300 mb-3">Available Permissions</h2>
        <div className="flex flex-wrap gap-2">
          {allPerms.map(p => (
            <span key={p.id} title={p.description}
              className="font-mono text-xs px-3 py-1.5 rounded-lg bg-surface-700 border border-white/[0.06] text-slate-400 cursor-default hover:border-accent/20 hover:text-accent/80 transition-colors">
              {p.name}
            </span>
          ))}
        </div>
      </div>

      {/* Roles list */}
      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3">
          <Spinner /><span className="text-slate-500 text-sm">Loading roles...</span>
        </div>
      ) : roles.length === 0 ? (
        <EmptyState icon="🏷️" title="No roles yet" description="Create your first role to get started" />
      ) : (
        <div className="space-y-4">
          {roles.map((role, i) => {
            const color = roleColors[role.name] || defaultColor
            const isOpen = expanded === role.id
            return (
              <div key={role.id} className={`card animate-fade-up opacity-0 stagger-${Math.min(i+2, 5)} transition-all`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className={`font-mono text-xs px-3 py-1.5 rounded-lg border font-medium ${color}`}>
                      {role.name}
                    </span>
                    <div>
                      <p className="text-slate-300 text-sm">{role.description || 'No description'}</p>
                      <p className="text-xs text-slate-600 font-mono mt-0.5">{role.permissions?.length ?? 0} permission{role.permissions?.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setExpanded(isOpen ? null : role.id)}
                      className="text-xs text-slate-500 hover:text-accent transition-colors font-mono">
                      {isOpen ? 'Hide ▲' : 'Expand ▼'}
                    </button>
                    <button onClick={() => setModal(role)}
                      className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-accent hover:border-accent/30 transition-all text-xs">
                      Edit
                    </button>
                    <button onClick={() => setConfirm(role)} className="btn-danger py-1.5 text-xs">Delete</button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-white/[0.05] animate-fade-in">
                    {role.permissions?.length === 0 ? (
                      <p className="text-slate-600 text-sm font-mono">No permissions assigned</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {role.permissions.map(p => (
                          <span key={p.id} title={p.description}
                            className={`font-mono text-xs px-3 py-1.5 rounded-lg border ${color}`}>
                            {p.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
