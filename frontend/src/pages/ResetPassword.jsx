import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { resetPassword } from '../api/client'
import { useAuth } from '../context/AuthContext'

// Maps to POST /auth/reset-password. Requires an authenticated session
// (get_current_user) plus the current password for re-verification.
export default function ResetPassword() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    old_password: '',
    new_password: '',
    confirm_new_password: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)
    try {
      await resetPassword({ email: user?.email_id, ...form })
      setSuccess(true)
      setForm({ old_password: '', new_password: '', confirm_new_password: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className="dashboard">
        <div className="dashboard-header">
          <p className="eyebrow">Account settings</p>
          <h1>Change password</h1>
          <p>Update your password using your current one.</p>
        </div>

        <div className="todo-form" style={{ maxWidth: 420 }}>
          {error && <div className="banner banner-error">{error}</div>}
          {success && <div className="banner banner-success">Password updated.</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="old_password">Current password</label>
              <input
                id="old_password"
                type="password"
                required
                value={form.old_password}
                onChange={(e) => update('old_password', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new_password">New password</label>
              <input
                id="new_password"
                type="password"
                required
                value={form.new_password}
                onChange={(e) => update('new_password', e.target.value)}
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
              />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
