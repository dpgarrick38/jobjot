import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState('')
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (mode === 'signup') {
      const { error } = await signUp(email, password)
      if (error) setError(error.message)
      else setDone(true)
    } else {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    }
    setLoading(false)
  }

  if (done) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <div style={{ fontSize: 32, marginBottom: 16 }}>✉️</div>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Check your email</h2>
      <p style={{ color: 'var(--text2)', fontSize: 14 }}>We sent a confirmation link to {email}</p>
    </div>
  )

  return (
    <div style={{ padding: 24, width: '100%', maxWidth: 420, margin: '0 auto', boxSizing: 'border-box' }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 40, marginTop: 40 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 500, letterSpacing: '.1em', color: 'var(--accent)' }}>
          JOBJOT
        </div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>
          Job documentation for the field
        </div>
      </div>

      {/* Tab switcher */}
      <div style={{ display: 'flex', marginBottom: 24, background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: 3 }}>
        {['signin', 'signup'].map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setError('') }}
            style={{
              flex: 1, padding: '8px 0', border: 'none', borderRadius: 4, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, fontFamily: 'var(--font)',
              background: mode === m ? 'var(--bg2)' : 'transparent',
              color: mode === m ? 'var(--text)' : 'var(--text3)',
              transition: 'all .15s'
            }}
          >
            {m === 'signin' ? 'Sign in' : 'Start free trial'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          className="input"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email"
          required
          autoComplete="email"
        />
        <input
          className="input"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          required
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          minLength={6}
        />

        {error && (
          <div style={{ fontSize: 13, color: 'var(--red)', background: 'rgba(224,80,80,.1)', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid rgba(224,80,80,.2)' }}>
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 4 }}>
          {loading ? '...' : mode === 'signin' ? 'Sign in' : 'Start 14-day free trial'}
        </button>
      </form>

      {mode === 'signup' && (
        <p style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
          14 days free, then $9/month. No credit card required to start.
        </p>
      )}
    </div>
  )
}
