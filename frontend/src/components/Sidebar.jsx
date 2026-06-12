import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Icon = ({ d }) => (
  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={d} />
  </svg>
)

const ICONS = {
  shield:  "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  grid:    "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
  users:   "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  tag:     "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3zM6 6h.008v.008H6V6z",
  clock:   "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
  check:   "M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  chat:    "M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155",
  logout:  "M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75",
}

export default function Sidebar() {
  const { user, logout, hasPermission } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => { await logout(); navigate('/login') }
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const navLink = (to, icon, label) => (
    <NavLink to={to} className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}>
      <Icon d={ICONS[icon]} />{label}
    </NavLink>
  )

  return (
    <aside className="w-64 shrink-0 h-screen flex flex-col glass border-r border-white/[0.05] sticky top-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/[0.05]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center shadow-glow">
            <Icon d={ICONS.shield} />
          </div>
          <div>
            <p className="font-display font-700 text-sm text-white tracking-wide">USER MANAGEMENT</p>
            <p className="text-xs text-slate-500 font-mono">Access Control</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">

        <p className="text-xs font-mono text-slate-600 uppercase tracking-widest px-4 pt-1 pb-2">General</p>
        {navLink('/dashboard', 'grid', 'Dashboard')}

        {hasPermission('attendance:mark') && (
          <>
            <p className="text-xs font-mono text-slate-600 uppercase tracking-widest px-4 pt-4 pb-2">Workspace</p>
            {navLink('/attendance', 'clock', 'Attendance')}
          </>
        )}

        {hasPermission('task:read') && navLink('/tasks', 'check', 'Tasks')}
        {hasPermission('chat:access') && navLink('/chat', 'chat', 'Chat')}

        {(hasPermission('user:read') || hasPermission('role:manage')) && (
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest px-4 pt-4 pb-2">Admin</p>
        )}
        {hasPermission('user:read')   && navLink('/users', 'users', 'Users')}
        {hasPermission('role:manage') && navLink('/roles', 'tag',   'Roles & Permissions')}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-white/[0.05]">
        <div className="flex items-center gap-3 px-2 py-3 rounded-xl hover:bg-white/[0.03] transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/40 to-cyan-700/40 border border-accent/20 flex items-center justify-center text-xs font-display font-600 text-accent">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <span className="badge-role text-xs">{user?.role}</span>
          </div>
          <button onClick={handleLogout} title="Logout"
            className="text-slate-500 hover:text-danger transition-colors p-1">
            <Icon d={ICONS.logout} />
          </button>
        </div>
      </div>
    </aside>
  )
}
