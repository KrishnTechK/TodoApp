import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { registerUser } from '../api/client'

// Maps to POST /auth/register. Backend requires the user to already exist
// (created by an admin) before they can set a password — see authRouter.py.
export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', confirm_password: '' })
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
      const res = await registerUser(form)
      navigate('/verify-otp', { state: { email: res?.data?.email_id || form.email } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Step 01 / 03"
      title="Create your credentials"
      tagline="Registration is only available for accounts an administrator has already provisioned. Enter the email your admin used."
      ledger={[
        { label: 'flow', value: 'register → verify → login' },
        { label: 'otp validity', value: '5 min' }
      ]}
    >
      <h2>Set a password</h2>
      <p className="subtitle">We'll email a one-time code to confirm it's really you.</p>

      {error && <div className="banner banner-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@company.com"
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
        <div className="field">
          <label htmlFor="confirm_password">Confirm password</label>
          <input
            id="confirm_password"
            type="password"
            required
            value={form.confirm_password}
            onChange={(e) => update('confirm_password', e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Sending code…' : 'Send verification code'}
        </button>
      </form>

      <div className="auth-card-footer">
        <span>Already verified?</span>
        <Link to="/login" className="btn-link">
          Sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
