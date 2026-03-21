import { useEffect, useRef, useState } from 'react'
import { useJobs } from '../hooks/useJobs'
import { usePhotos } from '../hooks/usePhotos'

export default function PhotosPage() {
  const { activeJob } = useJobs()
  const { photos, uploading, fetchPhotos, uploadPhoto, deletePhoto } = usePhotos(activeJob?.id)
  const [type, setType] = useState('before')
  const fileRef = useRef()

  useEffect(() => {
    if (activeJob?.id) fetchPhotos(activeJob.id)
  }, [activeJob?.id])

  async function handleFiles(e) {
    const files = Array.from(e.target.files)
    for (const file of files) {
      await uploadPhoto(file, type)
    }
    e.target.value = ''
  }

  const grouped = {
    before: photos.filter(p => p.type === 'before'),
    after:  photos.filter(p => p.type === 'after'),
    general: photos.filter(p => p.type === 'general'),
  }

  if (!activeJob) return (
    <div className="page" style={{ padding: 20 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Photos</h1>
      <p style={{ color: 'var(--text2)', fontSize: 14 }}>Start a job first to add photos.</p>
    </div>
  )

  return (
    <div className="page" style={{ padding: 20 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Photos</h1>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>{activeJob.title}</div>

      {/* Type selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['before', 'after', 'general'].map(t => (
          <button
            key={t}
            className="btn btn-ghost"
            onClick={() => setType(t)}
            style={{
              flex: 1,
              padding: '8px 0',
              fontSize: 12,
              fontFamily: 'var(--mono)',
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              borderColor: type === t ? 'var(--accent)' : 'var(--border)',
              color: type === t ? 'var(--accent)' : 'var(--text3)'
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Upload button */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        onChange={handleFiles}
        style={{ display: 'none' }}
      />
      <button
        className="btn btn-primary btn-full"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        style={{ marginBottom: 24 }}
      >
        {uploading ? 'Uploading...' : `📷 Add ${type} photo`}
      </button>

      {/* Photo grid by type */}
      {['before', 'after', 'general'].map(t => (
        grouped[t].length > 0 && (
          <div key={t} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 8 }}>
              {t} · {grouped[t].length}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {grouped[t].map(photo => (
                <div key={photo.id} style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--bg3)' }}>
                  <img
                    src={photo.url}
                    alt={photo.caption || t}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    onClick={() => {
                      if (confirm('Delete this photo?')) deletePhoto(photo.id, photo.storage_path)
                    }}
                    style={{
                      position: 'absolute', top: 4, right: 4,
                      background: 'rgba(0,0,0,.7)', border: 'none',
                      borderRadius: 4, color: '#fff', padding: '2px 6px', fontSize: 12, cursor: 'pointer'
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      ))}

      {photos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)', fontSize: 13, fontFamily: 'var(--mono)' }}>
          no photos yet
        </div>
      )}
    </div>
  )
}
