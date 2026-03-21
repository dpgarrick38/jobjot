import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function usePhotos(jobId) {
  const { user } = useAuth()
  const [photos, setPhotos] = useState([])
  const [uploading, setUploading] = useState(false)

  async function fetchPhotos(jId) {
    const id = jId || jobId
    if (!id) return
    const { data } = await supabase
      .from('photos')
      .select('*')
      .eq('job_id', id)
      .order('taken_at', { ascending: true })
    // Get signed URLs for each photo
    const withUrls = await Promise.all((data || []).map(async photo => {
      const { data: { signedUrl } } = await supabase.storage
        .from('photos')
        .createSignedUrl(photo.storage_path, 3600)
      return { ...photo, url: signedUrl }
    }))
    setPhotos(withUrls)
    return withUrls
  }

  async function uploadPhoto(file, type = 'general', caption = '') {
    if (!jobId || !user) return { error: 'No active job' }
    setUploading(true)

    const ext = file.name.split('.').pop()
    const path = `${user.id}/${jobId}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(path, file)

    if (uploadError) { setUploading(false); return { error: uploadError } }

    const { data, error } = await supabase
      .from('photos')
      .insert({ job_id: jobId, user_id: user.id, storage_path: path, type, caption })
      .select()
      .single()

    setUploading(false)
    if (!error) await fetchPhotos()
    return { data, error }
  }

  async function deletePhoto(photoId, storagePath) {
    await supabase.storage.from('photos').remove([storagePath])
    await supabase.from('photos').delete().eq('id', photoId)
    setPhotos(prev => prev.filter(p => p.id !== photoId))
  }

  return { photos, uploading, fetchPhotos, uploadPhoto, deletePhoto }
}
