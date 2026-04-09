import { useState, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { PhotoMeta } from '../types'

interface Props {
  entityType: string // plural: 'pens', 'inks', 'fills', 'samples'
  entityId: number
}

export default function PhotoGallery({ entityType, entityId }: Props) {
  const { isAuthenticated } = useAuth()
  const [photos, setPhotos] = useState<PhotoMeta[]>([])
  const [uploading, setUploading] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)

  const load = () => {
    api.listPhotos(entityType, entityId).then(setPhotos)
  }

  useEffect(load, [entityType, entityId])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await api.uploadPhoto(entityType, entityId, file)
      load()
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this photo?')) return
    await api.deletePhoto(id)
    load()
    setLightbox(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base/6 font-semibold text-zinc-950">Photos</h3>
        {isAuthenticated && (
          <label className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50 transition-colors">
            {uploading ? 'Uploading...' : 'Add Photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        )}
      </div>

      {photos.length === 0 ? (
        <p className="text-zinc-400 text-sm/6">No photos yet</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {photos.map(p => (
            <button
              key={p.id}
              onClick={() => setLightbox(p.id)}
              className="aspect-square rounded-lg overflow-hidden bg-zinc-100 hover:ring-2 hover:ring-blue-500 transition-all"
            >
              <img
                src={api.photoUrl(p.id)}
                alt={p.caption || p.filename}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <img
              src={api.photoUrl(lightbox)}
              alt=""
              className="max-w-full max-h-[85vh] rounded-lg object-contain"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              {isAuthenticated && (
                <button
                  onClick={() => handleDelete(lightbox)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-red-500"
                >
                  Delete
                </button>
              )}
              <button
                onClick={() => setLightbox(null)}
                className="rounded-lg bg-zinc-700 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
