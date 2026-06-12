import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())        e.name     = 'Name is required'
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (form.password.length < 8) e.password = 'Min 8 characters'
    if (!/[A-Z]/.test(form.password)) e.password = 'Needs uppercase letter'
    if (!/[0-9]/.test(form.password)) e.password = 'Needs a digit'
    if (!/[@$!%*?&]/.test(form.password)) e.password = 'Needs special char (@$!%*?&)'
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      await signup(form.name, form.email, form.password)
      navigate('/login', { state: { success: 'Account created! Please sign in.' } })
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      setErrors({ api: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-800/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 items-center justify-center rounded-2xl bg-accent/10 border border-accent/30 shadow-glow mb-4">
            <svg className="w-6 h-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
            </svg>
          </div>
          <h1 className="font-display font-800 text-2xl text-white">Create account</h1>
          <p className="text-slate-500 text-sm mt-1">You'll be assigned the <span className="text-accent font-mono">Viewer</span> role by default</p>
        </div>

        <div className="card">
          <form onSubmit={submit} className="space-y-4">
            {[
              { name: 'name',     label: 'Full Name',  type: 'text',     placeholder: 'John Doe' },
              { name: 'email',    label: 'Email',      type: 'email',    placeholder: 'you@example.com' },
              { name: 'password', label: 'Password',   type: 'password', placeholder: '••••••••' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">{f.label}</label>
                <input name={f.name} type={f.type} value={form[f.name]} onChange={handle}
                  className={`input-field ${errors[f.name] ? 'border-danger/50' : ''}`}
                  placeholder={f.placeholder} />
                {errors[f.name] && <p className="text-danger text-xs mt-1">{errors[f.name]}</p>}
              </div>
            ))}

            {errors.api && (
              <div className="px-4 py-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
                {errors.api}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 justify-center flex items-center gap-2">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-surface-900/30 border-t-surface-900 rounded-full animate-spin" /> Creating...</>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already registered? <Link to="/login" className="text-accent hover:text-accent-glow transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
