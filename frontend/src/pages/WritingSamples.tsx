import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { WritingSample } from '../types'

export default function WritingSamples() {
  const { isAuthenticated } = useAuth()
  const [samples, setSamples] = useState<WritingSample[]>([])
  const [uploading, setUploading] = useState(false)

  const load = () => api.listWritingSamples().then(setSamples)
  useEffect(() => { load() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await api.createWritingSample(file)
      load()
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Writing Samples</h1>
          <p className="text-stone-500 text-sm mt-1">Photos of writing with annotated pen/ink/paper regions</p>
        </div>
        {isAuthenticated && (
          <label className="cursor-pointer bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        )}
      </div>

      {samples.length === 0 ? (
        <p className="text-stone-400 text-center py-12">No writing samples yet. Upload a photo to get started!</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {samples.map(ws => (
            <Link
              key={ws.id}
              to={`/writing-samples/${ws.id}`}
              className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden hover:shadow-md hover:border-amber-300 transition-all"
            >
              <div className="aspect-[4/3] bg-stone-100">
                <img
                  src={api.writingSampleImageUrl(ws.id)}
                  alt={ws.caption || ws.filename}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="font-medium text-stone-800 text-sm truncate">
                  {ws.caption || ws.filename}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
                  <span>{ws.regionCount} region{ws.regionCount !== 1 ? 's' : ''}</span>
                  <span>{ws.createdAt.split('T')[0]}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
