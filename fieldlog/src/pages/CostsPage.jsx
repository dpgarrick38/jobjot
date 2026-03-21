import { useEffect, useRef, useState } from 'react'
import { useJobs } from '../hooks/useJobs'
import { useMaterials } from '../hooks/useMaterials'

export default function CostsPage() {
  const { activeJob } = useJobs()
  const { materials, loading, total, fetchMaterials, addMaterial, deleteMaterial } = useMaterials(activeJob?.id)
  const [desc, setDesc] = useState('')
  const [amount, setAmount] = useState('')
  const [adding, setAdding] = useState(false)
  const receiptRef = useRef()

  useEffect(() => {
    if (activeJob?.id) fetchMaterials(activeJob.id)
  }, [activeJob?.id])

  async function handleAdd(e) {
    e.preventDefault()
    if (!desc.trim() || !amount) return
    setAdding(true)
    const receipt = receiptRef.current?.files[0] || null
    await addMaterial(desc.trim(), amount, receipt)
    setDesc('')
    setAmount('')
    if (receiptRef.current) receiptRef.current.value = ''
    setAdding(false)
  }

  if (!activeJob) return (
    <div className="page" style={{ padding: 20 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Costs</h1>
      <p style={{ color: 'var(--text2)', fontSize: 14 }}>Start a job first to track materials.</p>
    </div>
  )

  return (
    <div className="page" style={{ padding: 20 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Costs</h1>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>{activeJob.title}</div>

      {/* Total */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em' }}>
          Total Materials
        </div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 500, color: 'var(--accent)' }}>
          ${total.toFixed(2)}
        </div>
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        <input
          className="input"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          placeholder="Item description"
          required
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontFamily: 'var(--mono)' }}>$</span>
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              style={{ paddingLeft: 26 }}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={adding} style={{ flexShrink: 0 }}>
            {adding ? '...' : 'Add'}
          </button>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input ref={receiptRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} />
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 12px' }}
            onClick={() => receiptRef.current?.click()}>
            📎 Attach receipt
          </button>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>optional</span>
        </label>
      </form>

      {/* List */}
      {loading ? (
        <div style={{ color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 13 }}>loading...</div>
      ) : materials.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)', fontSize: 13, fontFamily: 'var(--mono)' }}>
          no items yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {materials.map(m => (
            <div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{m.description}</div>
                {m.receipt_path && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>📎 receipt attached</div>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 15, fontWeight: 500, color: 'var(--text)' }}>
                  ${Number(m.amount).toFixed(2)}
                </span>
                <button
                  onClick={() => { if (confirm('Remove this item?')) deleteMaterial(m.id) }}
                  style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 16, padding: 4, cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
