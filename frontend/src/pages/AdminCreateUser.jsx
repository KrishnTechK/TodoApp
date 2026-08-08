import { useState } from 'react'
import Navbar from '../components/Navbar'
import { adminCreateUser } from '../api/client'

// Maps to POST /auth/admin/create-user. The very first admin can be
// created without a token; after that the backend requires an
// authenticated admin (see authRouter.py). We send whatever token is in
// storage — the request tool already attaches it when auth: true.
export default function AdminCreateUser() {
  const [form, setForm] = useState({ username: '', email: '', role: 'user' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess(null)
    setLoading(true)
    try {
      const res = await adminCreateUser(form)
      setSuccess(res?.data)
      setForm({ username: '', email: '', role: 'user' })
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
          <p className="eyebrow">Admin</p>
          <h1>Provision a user</h1>
          <p>The user still needs to register their own password afterward.</p>
        </div>

        <div className="todo-form" style={{ maxWidth: 420 }}>
          {error && <div className="banner banner-error">{error}</div>}
          {success && (
            <div className="banner banner-success">
              Created {success.username} ({success.email}).
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                required
                value={form.username}
                onChange={(e) => update('username', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="role">Role</label>
              <select id="role" value={form.role} onChange={(e) => update('role', e.target.value)}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Creating…' : 'Create user'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
