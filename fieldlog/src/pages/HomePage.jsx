import { useState, useEffect } from 'react'
import { useJobs } from '../hooks/useJobs'
import { format, formatDistanceToNow } from 'date-fns'

export default function HomePage() {
  const { activeJob, startJob, endJob, addNote, loading } = useJobs()
  const [title, setTitle] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [starting, setStarting] = useState(false)
  const [elapsed, setElapsed] = useState('')

  // Live elapsed timer
  useEffect(() => {
    if (!activeJob) return
    const tick = () => setElapsed(
      formatDistanceToNow(new Date(activeJob.started_at), { includeSeconds: true })
    )
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [activeJob])

  async function handleStart(e) {
    e.preventDefault()
    if (!title.trim()) return
    setStarting(true)
    await startJob(title.trim(), address.trim())
    setTitle('')
    setAddress('')
    setStarting(false)
  }

  async function handleEnd() {
    if (!confirm('Mark this job as complete?')) return
    await endJob(activeJob.id)
  }

  async function handleNote(e) {
    e.preventDefault()
    if (!note.trim() || !activeJob) return
    const combined = activeJob.notes
      ? `${activeJob.notes}\n[${format(new Date(), 'h:mm a')}] ${note.trim()}`
      : `[${format(new Date(), 'h:mm a')}] ${note.trim()}`
    await addNote(activeJob.id, combined)
    setNote('')
  }

  if (loading) return (
    <div className="page" style={{ padding: 20, color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 13 }}>
      loading...
    </div>
  )

  return (
    <div className="page" style={{ padding: 20 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 4 }}>
          {format(new Date(), 'EEE MMM d')}
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.01em' }}>
          {activeJob ? 'Active Job' : 'Start a Job'}
        </h1>
      </div>

      {activeJob ? (
        // ACTIVE JOB VIEW
        <div>
          {/* Job card */}
          <div className="card" style={{ marginBottom: 16, borderColor: 'rgba(232,160,32,.3)', borderWidth: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{activeJob.title}</div>
                {activeJob.address && (
                  <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{activeJob.address}</div>
                )}
              </div>
              <span className="badge badge-active">● Active</span>
            </div>

            {/* Timer */}
            <div style={{
              background: 'var(--bg3)',
              borderRadius: 'var(--radius)',
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14
            }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Duration</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: 'var(--accent)' }}>{elapsed}</div>
            </div>

            {/* Notes log */}
            {activeJob.notes && (
              <div style={{
                background: 'var(--bg3)',
                borderRadius: 'var(--radius)',
                padding: 12,
                marginBottom: 14,
                fontSize: 13,
                color: 'var(--text2)',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                maxHeight: 140,
                overflowY: 'auto'
              }}>
                {activeJob.notes}
              </div>
            )}

            {/* Add note */}
            <form onSubmit={handleNote} style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Add a note..."
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-ghost" style={{ flexShrink: 0, padding: '10px 14px' }}>
                Log
              </button>
            </form>
          </div>

          {/* End job */}
          <button className="btn btn-full btn-lg" onClick={handleEnd} style={{
            background: 'var(--bg3)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            fontWeight: 700
          }}>
            ✓ End Job
          </button>

          {/* GPS tag */}
          {activeJob.lat && (
            <div style={{ textAlign: 'center', marginTop: 12, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>
              📍 {activeJob.lat.toFixed(4)}, {activeJob.lng.toFixed(4)}
            </div>
          )}
        </div>
      ) : (
        // START JOB FORM
        <form onSubmit={handleStart}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: 6 }}>
                Job name *
              </label>
              <input
                className="input"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Kitchen AC repair"
                autoFocus
                required
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: 6 }}>
                Address (optional)
              </label>
              <input
                className="input"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="123 Main St"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={starting || !title.trim()}
              style={{ marginTop: 8 }}
            >
              {starting ? 'Starting...' : '⚡ Start Job'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
