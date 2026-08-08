import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { forgotPassword } from '../api/client'

// Maps to POST /auth/forgot-password. Backend always returns a generic
// success message (even if the email doesn't exist) to avoid leaking
// which emails are registered — so we mirror that neutrality here.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await forgotPassword({ email })
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Reset your password"
      tagline="We'll send a reset link to your inbox if an account exists for that address."
      ledger={[{ label: 'endpoint', value: 'POST /auth/forgot-password' }]}
    >
      <h2>Forgot password</h2>
      <p className="subtitle">Enter the email tied to your account.</p>

      {error && <div className="banner banner-error">{error}</div>}
      {sent && (
        <div className="banner banner-success">
          If that email exists, a reset link is on its way.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <div className="auth-card-footer">
        <Link to="/login" className="btn-link">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
