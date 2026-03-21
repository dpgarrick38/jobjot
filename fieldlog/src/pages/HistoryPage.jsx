import { useState } from 'react'
import { useJobs } from '../hooks/useJobs'
import { usePhotos } from '../hooks/usePhotos'
import { useMaterials } from '../hooks/useMaterials'
import { generateJobReport, generateDailySummary } from '../lib/pdf'
import { format, isToday, isYesterday } from 'date-fns'

function JobRow({ job }) {
  const { fetchPhotos } = usePhotos(job.id)
  const { fetchMaterials } = useMaterials(job.id)
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    const [photos, materials] = await Promise.all([
      fetchPhotos(job.id),
      fetchMaterials(job.id)
    ])
    await generateJobReport(job, photos || [], materials || [])
    setExporting(false)
  }

  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {job.title}
        </div>
        <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)' }}>
          {format(new Date(job.started_at), 'h:mm a')}
          {job.ended_at ? ` → ${format(new Date(job.ended_at), 'h:mm a')}` : ' → ongoing'}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span className={`badge ${job.status === 'active' ? 'badge-active' : 'badge-done'}`}>
          {job.status === 'active' ? '● Live' : '✓ Done'}
        </span>
        <button
          className="btn btn-ghost"
          onClick={handleExport}
          disabled={exporting}
          style={{ fontSize: 12, padding: '6px 10px' }}
        >
          {exporting ? '...' : '↓ PDF'}
        </button>
      </div>
    </div>
  )
}

export default function HistoryPage() {
  const { jobs, loading } = useJobs()

  // Group jobs by day
  const grouped = jobs.reduce((acc, job) => {
    const d = new Date(job.started_at)
    const key = format(d, 'yyyy-MM-dd')
    const label = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'EEE MMM d')
    if (!acc[key]) acc[key] = { label, jobs: [] }
    acc[key].jobs.push(job)
    return acc
  }, {})

  const todayJobs = jobs.filter(j => isToday(new Date(j.started_at)))

  return (
    <div className="page" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>History</h1>
        {todayJobs.length > 0 && (
          <button
            className="btn btn-ghost"
            onClick={() => generateDailySummary(todayJobs)}
            style={{ fontSize: 12, padding: '7px 12px' }}
          >
            ↓ Daily summary
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 13 }}>loading...</div>
      ) : jobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text3)', fontSize: 13, fontFamily: 'var(--mono)' }}>
          no jobs yet
        </div>
      ) : (
        Object.entries(grouped).map(([key, { label, jobs: dayJobs }]) => (
          <div key={key} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 10 }}>
              {label} · {dayJobs.length} job{dayJobs.length !== 1 ? 's' : ''}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {dayJobs.map(job => <JobRow key={job.id} job={job} />)}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
