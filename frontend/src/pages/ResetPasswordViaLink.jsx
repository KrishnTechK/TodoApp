import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { resetPasswordViaLink } from '../api/client'

// Maps to POST /auth/reset_pswd/{id}. The backend embeds the user id in
// the emailed link (see forgot_password in authRouter.py), so this page
// reads it from the route params.
export default function ResetPasswordViaLink() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ new_password: '', confirm_new_password: '' })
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
      await resetPasswordViaLink(id, form)
      navigate('/login', { state: { justReset: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Choose a new password"
      tagline="This link is single-use and tied to your account. Once submitted, sign in with the new password."
      ledger={[{ label: 'link id', value: id?.slice(0, 8) + '…' }]}
    >
      <h2>New password</h2>
      <p className="subtitle">Pick something you haven't used before.</p>

      {error && <div className="banner banner-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="new_password">New password</label>
          <input
            id="new_password"
            type="password"
            required
            value={form.new_password}
            onChange={(e) => update('new_password', e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <div className="field">
          <label htmlFor="confirm_new_password">Confirm new password</label>
          <input
            id="confirm_new_password"
            type="password"
            required
            value={form.confirm_new_password}
            onChange={(e) => update('confirm_new_password', e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Updating…' : 'Update password'}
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
