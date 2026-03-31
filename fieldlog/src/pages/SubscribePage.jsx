import { useState } from 'react'
import { useAuth } from "../hooks/useAuth"
import { supabase } from "../lib/supabase"

const PLANS = [
  {
    id: 'solo',
    name: 'Solo',
    price: '$9',
    description: 'Perfect for independent trade workers',
    features: ['1 user', 'Unlimited jobs & notes', 'Before/after photo docs', 'Material cost tracking', 'PDF export & share'],
  },
  {
    id: 'crew',
    name: 'Small Crew',
    price: '$19',
    description: 'For small teams working together',
    features: ['Up to 3 users', 'Everything in Solo', 'Shared job history', 'Team photo docs', 'PDF export & share'],
    recommended: true,
  }
]

export default function SubscribePage() {
  const { user, signOut } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState('solo')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubscribe() {
    setLoading(true)
    setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ email: user.email, plan: selectedPlan })
      })
      const { url, error: err } = await res.json()
      if (url) window.location.href = url
      else setError(err || 'Something went wrong. Please try again.')
    } catch (e) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div style={{ padding: 24, maxWidth: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginTop: 32, marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Choose a plan</h2>
        <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6 }}>
          14-day free trial on both plans. Cancel anytime.
        </p>
      </div>

      {/* Plan selector */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {PLANS.map(plan => (
          <div
            key={plan.id}
            onClick={() => setSelectedPlan(plan.id)}
            style={{
              cursor: 'pointer',
              borderRadius: 'var(--radius-lg)',
              border: selectedPlan === plan.id
                ? '2px solid var(--accent)'
                : '1px solid var(--border)',
              background: 'var(--bg2)',
              padding: '16px 18px',
              position: 'relative',
              transition: 'border-color .15s'
            }}
          >
            {plan.recommended && (
              <div style={{
                position: 'absolute', top: -11, left: 16,
                background: 'var(--accent)', color: '#0f0f0f',
                fontSize: 10, fontWeight: 700, fontFamily: 'var(--mono)',
                padding: '2px 10px', borderRadius: 4,
                textTransform: 'uppercase', letterSpacing: '.06em'
              }}>
                Best value
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{plan.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{plan.description}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                <span style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--mono)' }}>{plan.price}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>/mo</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {plan.features.map(f => (
                <div key={f} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, color: 'var(--text2)' }}>
                  <span style={{ color: 'var(--green)', flexShrink: 0 }}>✓</span> {f}
                </div>
              ))}
            </div>

            {/* Selection indicator */}
            <div style={{
              position: 'absolute', top: 16, right: 18,
              width: 18, height: 18, borderRadius: '50%',
              border: selectedPlan === plan.id ? '5px solid var(--accent)' : '1.5px solid var(--border)',
              background: 'var(--bg)',
              transition: 'border .15s'
            }} />
          </div>
        ))}
      </div>

      {error && (
        <div style={{ fontSize: 13, color: 'var(--red)', background: 'rgba(224,80,80,.1)', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid rgba(224,80,80,.2)', marginBottom: 14 }}>
          {error}
        </div>
      )}

      <button
        className="btn btn-primary btn-full btn-lg"
        onClick={handleSubscribe}
        disabled={loading}
      >
        {loading ? 'Redirecting to checkout...' : `Start free trial — ${PLANS.find(p => p.id === selectedPlan)?.price}/month after`}
      </button>

      <button
        onClick={signOut}
        style={{ display: 'block', margin: '16px auto 0', background: 'none', border: 'none', color: 'var(--text3)', fontSize: 13, cursor: 'pointer' }}
      >
        Sign out
      </button>
    </div>
  )
}