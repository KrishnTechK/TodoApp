import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { loginUser } from '../api/client'
import { useAuth } from '../context/AuthContext'

// Maps to POST /auth/login.
export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUser(form)
      login(res)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your ledger"
      tagline="Access your todos and account settings with your username and password."
      ledger={[
        { label: 'protocol', value: 'JWT bearer' },
        { label: 'endpoint', value: 'POST /auth/login' }
      ]}
    >
      <h2>Sign in</h2>
      <p className="subtitle">Use the username set when your account was verified.</p>

      {error && <div className="banner banner-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            required
            value={form.username}
            onChange={(e) => update('username', e.target.value)}
            placeholder="jane.doe"
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="auth-card-footer">
        <Link to="/forgot-password" className="btn-link">
          Forgot password?
        </Link>
        <Link to="/register" className="btn-link">
          Need to register?
        </Link>
      </div>
    </AuthLayout>
  )
}
