import { FormEvent, ReactNode, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('traveler@example.com')
  const [password, setPassword] = useState('Traveler@123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true); setError('')
    try {
      const user = await login(email, password)
      navigate(user.role === 'ADMIN' ? '/admin' : ((location.state as { from?: string })?.from || '/dashboard'))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your journeys.">
      <form className="form-stack" onSubmit={submit}>
        {error && <div className="alert error">{error}</div>}
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="button full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <p>New to TravelVista? <Link to="/register">Create an account</Link></p>
        <div className="demo-note"><strong>Admin demo</strong><span>admin@travelvista.com / Admin@123</span></div>
      </form>
    </AuthShell>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true); setError('')
    try {
      await register(form)
      navigate('/dashboard')
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Save trips, book securely and track every journey.">
      <form className="form-stack" onSubmit={submit}>
        {error && <div className="alert error">{error}</div>}
        <label>Full name<input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>Password<input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        <button className="button full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        <p>Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthShell>
  )
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="auth-page">
      <div className="auth-visual">
        <Link className="brand light-brand" to="/"><span className="brand-mark">TV</span><strong>TravelVista</strong></Link>
        <div><span className="eyebrow light">Travel better</span><h2>Thoughtful journeys begin with a simple plan.</h2><p>Discover, compare, book and manage your travel in one place.</p></div>
      </div>
      <div className="auth-panel"><div className="auth-box"><h1>{title}</h1><p>{subtitle}</p>{children}</div></div>
    </section>
  )
}
