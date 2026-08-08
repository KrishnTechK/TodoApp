import { useRef } from 'react'

// Six-digit OTP entry rendered as individual boxes. Backend just wants a
// single `otp` string (see schemas/user.py -> VerifyOtpRequest), so this
// component joins the digits and reports them via onChange.
export default function OtpInput({ length = 6, value, onChange }) {
  const inputsRef = useRef([])
  const digits = value.split('').concat(Array(length).fill('')).slice(0, length)

  function setDigit(index, char) {
    const next = [...digits]
    next[index] = char
    onChange(next.join('').replace(/\s/g, ''))
  }

  function handleChange(e, index) {
    const char = e.target.value.replace(/[^0-9]/g, '').slice(-1)
    setDigit(index, char)
    if (char && index < length - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(e, index) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  function handlePaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, length)
    if (!pasted) return
    e.preventDefault()
    onChange(pasted.padEnd(length, '').slice(0, length).trimEnd())
    const lastIndex = Math.min(pasted.length, length - 1)
    inputsRef.current[lastIndex]?.focus()
  }

  return (
    <div className="otp-row" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          className={`otp-box${digit ? ' filled' : ''}`}
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          aria-label={`OTP digit ${i + 1}`}
        />
      ))}
    </div>
  )
}
