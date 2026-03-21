import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

// This page shows when trial has expired
// Stripe Checkout is handled server-side via a Supabase Edge Function
// See /supabase/functions/create-checkout/index.ts

export default function SubscribePage() {
  const { user, signOut } = useAuth()
  const [loading, setLoading] = useState(false)

  async function handleSubscribe() {
    setLoading(true)
    // Call your Supabase Edge Function to create a Stripe Checkout session
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await import('../lib/supabase').then(m => m.supabase.auth.getSession())).data.session?.access_token}`
      },
      body: JSON.stringify({ email: user.email })
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    else setLoading(false)
  }

  return (
    <div style={{ padding: 28, maxWidth: 360, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ marginTop: 40, marginBottom: 32 }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Trial ended</h2>
        <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6 }}>
          Subscribe to keep logging jobs, photos, and materials.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 24, textAlign: 'left' }}>
        <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>$9<span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text2)' }}>/month</span></div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 16 }}>Cancel anytime</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {['Unlimited jobs & notes', 'Before/after photo docs', 'Material cost tracking', 'PDF export & share'].map(f => (
            <div key={f} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: 'var(--text2)' }}>
              <span style={{ color: 'var(--green)' }}>✓</span> {f}
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-primary btn-full btn-lg" onClick={handleSubscribe} disabled={loading}>
        {loading ? 'Redirecting...' : 'Subscribe — $9/month'}
      </button>

      <button onClick={signOut} style={{ marginTop: 16, background: 'none', border: 'none', color: 'var(--text3)', fontSize: 13, cursor: 'pointer' }}>
        Sign out
      </button>
    </div>
  )
}
