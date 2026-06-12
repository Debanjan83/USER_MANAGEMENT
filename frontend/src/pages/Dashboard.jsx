import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { StatCard, Spinner } from '../components/UI'
import api from '../api/axios'

export default function Dashboard() {
  const { user, hasPermission } = useAuth()
  const [stats, setStats] = useState({ users: null, roles: null, permissions: null })
  const [loading, setLoading] = useState(true)
  const [recentUsers, setRecentUsers] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const [usersRes, rolesRes, permsRes] = await Promise.allSettled([
          hasPermission('user:read') ? api.get('/users?size=5') : Promise.resolve(null),
          api.get('/roles'),
          api.get('/permissions'),
        ])
        const usersData = usersRes.value?.data
        const rolesData = rolesRes.value?.data
        const permsData = permsRes.value?.data
        setStats({
          users:       usersData?.totalElements ?? '—',
          roles:       Array.isArray(rolesData) ? rolesData.length : '—',
          permissions: Array.isArray(permsData) ? permsData.length : '—',
        })
        if (usersData?.content) setRecentUsers(usersData.content.slice(0, 5))
      } catch { /* silent */ } finally { setLoading(false) }
    }
    load()
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const permList = user?.permissions ?? []

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-10 animate-fade-up">
        <p className="text-sm font-mono text-slate-500 mb-1">{greeting} 👋</p>
        <h1 className="font-display font-800 text-3xl text-white">{user?.name}</h1>
        <p className="text-slate-400 text-sm mt-1">
          Signed in as <span className="text-accent font-mono">{user?.role}</span>
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-8"><Spinner /><span className="text-slate-500 text-sm">Loading stats…</span></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          <StatCard label="Total Users"   value={stats.users}       icon="👥" color="accent"  delay="stagger-1" />
          <StatCard label="Roles Defined" value={stats.roles}       icon="🏷️"  color="success" delay="stagger-2" />
          <StatCard label="Permissions"   value={stats.permissions} icon="🔑" color="warning" delay="stagger-3" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {hasPermission('user:read') && recentUsers.length > 0 && (
          <div className="card animate-fade-up stagger-4 opacity-0">
            <h2 className="font-display font-700 text-base text-white mb-4">Recent Users</h2>
            <div className="space-y-2">
              {recentUsers.map(u => (
                <div key={u.id} className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent/30 to-cyan-700/30 border border-accent/20 flex items-center justify-center text-xs font-display font-600 text-accent">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm text-slate-200">{u.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={u.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}>{u.status}</span>
                    {u.roleName && <span className="badge-role">{u.roleName}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card animate-fade-up stagger-5 opacity-0">
          <h2 className="font-display font-700 text-base text-white mb-4">Your Permissions</h2>
          {permList.length === 0 ? (
            <p className="text-slate-500 text-sm">No permissions assigned.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {permList.map(p => (
                <span key={p} className="font-mono text-xs px-3 py-1.5 rounded-lg bg-accent/5 border border-accent/15 text-accent/80">
                  {p}
                </span>
              ))}
            </div>
          )}
          <div className="mt-6 pt-5 border-t border-white/[0.04]">
            <h3 className="font-display font-600 text-sm text-slate-300 mb-3">Role Details</h3>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex justify-between">
                <span>Name</span><span className="badge-role">{user?.role}</span>
              </div>
              <div className="flex justify-between">
                <span>Access level</span>
                <span className="text-slate-300">
                  {user?.role === 'Admin' ? 'Full access' : user?.role === 'Manager' ? 'Read & write' : 'Read only'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
