import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import OtpInput from '../components/OtpInput'
import { verifyOtp, resendOtp } from '../api/client'
import { useAuth } from '../context/AuthContext'

// Maps to POST /auth/verify-otp. On success the backend returns an
// access_token immediately, so we log the user straight in.
export default function VerifyOtp() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const emailHint = location.state?.email

  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    if (otp.length !== 6) {
      setError('Enter all 6 digits.')
      return
    }
    setLoading(true)
    try {
      const res = await verifyOtp({ otp })
      login(res)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (!emailHint) {
      setError('Missing email — go back and register again to resend a code.')
      return
    }
    setError('')
    setInfo('')
    setResending(true)
    try {
      await resendOtp(emailHint)
      setInfo('A new code is on its way.')
    } catch (err) {
      setError(err.message)
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Step 02 / 03"
      title="Confirm the code"
      tagline="Check the inbox for the address you registered with. Codes expire five minutes after they're issued."
      ledger={[
        { label: 'sent to', value: emailHint || 'your email' },
        { label: 'expires', value: '5 min' }
      ]}
    >
      <h2>Enter the 6-digit code</h2>
      <p className="subtitle">Paste or type the code from your email.</p>

      {error && <div className="banner banner-error">{error}</div>}
      {info && <div className="banner banner-success">{info}</div>}

      <form onSubmit={handleSubmit}>
        <OtpInput value={otp} onChange={setOtp} />
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Verifying…' : 'Verify & continue'}
        </button>
      </form>

      <div className="auth-card-footer">
        <button className="btn-link" onClick={handleResend} disabled={resending}>
          {resending ? 'Resending…' : 'Resend code'}
        </button>
        <Link to="/login" className="btn-link">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
