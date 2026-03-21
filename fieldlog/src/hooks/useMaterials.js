import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useMaterials(jobId) {
  const { user } = useAuth()
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(false)

  async function fetchMaterials(jId) {
    const id = jId || jobId
    if (!id) return
    setLoading(true)
    const { data } = await supabase
      .from('materials')
      .select('*')
      .eq('job_id', id)
      .order('added_at', { ascending: true })
    setMaterials(data || [])
    setLoading(false)
    return data || []
  }

  async function addMaterial(description, amount, receiptFile = null) {
    if (!jobId || !user) return { error: 'No active job' }

    let receipt_path = null
    if (receiptFile) {
      const ext = receiptFile.name.split('.').pop()
      const path = `${user.id}/${jobId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(path, receiptFile)
      if (!uploadError) receipt_path = path
    }

    const { data, error } = await supabase
      .from('materials')
      .insert({ job_id: jobId, user_id: user.id, description, amount: parseFloat(amount), receipt_path })
      .select()
      .single()

    if (!error) setMaterials(prev => [...prev, data])
    return { data, error }
  }

  async function deleteMaterial(materialId) {
    await supabase.from('materials').delete().eq('id', materialId)
    setMaterials(prev => prev.filter(m => m.id !== materialId))
  }

  const total = materials.reduce((sum, m) => sum + Number(m.amount), 0)

  return { materials, loading, total, fetchMaterials, addMaterial, deleteMaterial }
}
