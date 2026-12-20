import { useEffect, useState } from 'react'
import { verifyEmail, resetPassword } from '../api/auth'

type Props = { kind: 'verify' | 'reset'; token: string; onClose: () => void }

export default function EmailLinkModal({ kind, token, onClose }: Props) {
  const [msg, setMsg] = useState(kind === 'verify' ? 'Verifying...' : '')
  const [error, setError] = useState('')
  const [password, setPassword] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (kind !== 'verify') return
    verifyEmail(token)
      .then(() => setMsg('Email verified! You can log in now.'))
      .catch((e) => setError((e as Error).message))
  }, [kind, token])

  async function submitReset() {
    setError('')
    try {
      await resetPassword(token, password)
      setDone(true)
      setMsg('Password changed. You can log in now.')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>✕</button>
        <h2 className="modal-title">{kind === 'verify' ? 'VERIFY EMAIL' : 'NEW PASSWORD'}</h2>
        {msg && <p className="modal-switch">{msg}</p>}
        {error && <p className="modal-error">{error}</p>}
        {kind === 'reset' && !done && (
          <>
            <input
              className="modal-input"
              type="password"
              placeholder="New password (6+ characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="btn" onClick={submitReset}>Change password</button>
          </>
        )}
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}