import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useJobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [activeJob, setActiveJob] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchJobs()
  }, [user])

  async function fetchJobs() {
    setLoading(true)
    const { data } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setJobs(data || [])
    setActiveJob(data?.find(j => j.status === 'active') || null)
    setLoading(false)
  }

  async function startJob(title, address = '') {
    // Get GPS if available
    let lat = null, lng = null
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
      )
      lat = pos.coords.latitude
      lng = pos.coords.longitude
    } catch (_) {}

    const { data, error } = await supabase
      .from('jobs')
      .insert({ user_id: user.id, title, address, lat, lng, status: 'active' })
      .select()
      .single()

    if (!error) {
      setJobs(prev => [data, ...prev])
      setActiveJob(data)
    }
    return { data, error }
  }

  async function endJob(jobId) {
    const { data, error } = await supabase
      .from('jobs')
      .update({ status: 'completed', ended_at: new Date().toISOString() })
      .eq('id', jobId)
      .select()
      .single()

    if (!error) {
      setJobs(prev => prev.map(j => j.id === jobId ? data : j))
      setActiveJob(null)
    }
    return { data, error }
  }

  async function addNote(jobId, notes) {
    const { data, error } = await supabase
      .from('jobs')
      .update({ notes })
      .eq('id', jobId)
      .select()
      .single()

    if (!error) setJobs(prev => prev.map(j => j.id === jobId ? data : j))
    return { data, error }
  }

  return { jobs, activeJob, loading, fetchJobs, startJob, endJob, addNote }
}
