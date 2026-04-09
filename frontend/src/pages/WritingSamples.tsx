import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { Heading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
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
      <div className="flex items-end justify-between">
        <div>
          <Heading>Writing Samples</Heading>
          <Text>Photos of writing with annotated pen/ink/paper regions</Text>
        </div>
        {isAuthenticated && (
          <label className="cursor-pointer rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

      {samples.length === 0 ? (
        <p className="text-zinc-400 text-center py-12 text-sm/6">No writing samples yet. Upload a photo to get started!</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {samples.map(ws => (
            <Link
              key={ws.id}
              to={`/writing-samples/${ws.id}`}
              className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 overflow-hidden hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] bg-zinc-100">
                <img
                  src={api.writingSampleImageUrl(ws.id)}
                  alt={ws.caption || ws.filename}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="text-sm/6 font-medium text-zinc-950 truncate">
                  {ws.caption || ws.filename}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-zinc-400">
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
