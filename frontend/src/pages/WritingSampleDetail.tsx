import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import RegionAnnotator from '../components/RegionAnnotator'
import type { WritingSample, SampleRegion } from '../types'

export default function WritingSampleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const wsId = Number(id)

  const [ws, setWs] = useState<WritingSample | null>(null)
  const [regions, setRegions] = useState<SampleRegion[]>([])
  const [editing, setEditing] = useState(false)
  const [caption, setCaption] = useState('')
  const [notes, setNotes] = useState('')

  const loadRegions = () => api.listSampleRegions(wsId).then(setRegions)

  useEffect(() => {
    api.getWritingSample(wsId).then(s => {
      setWs(s)
      setCaption(s.caption)
      setNotes(s.notes)
    })
    loadRegions()
  }, [id])

  const handleSaveMeta = async () => {
    await api.updateWritingSample(wsId, { caption, notes })
    setWs(prev => prev ? { ...prev, caption, notes } : prev)
    setEditing(false)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this writing sample and all its regions?')) return
    await api.deleteWritingSample(wsId)
    navigate('/writing-samples')
  }

  if (!ws) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-lg/8 font-semibold text-zinc-950">{ws.caption || ws.filename}</h1>
          <p className="text-sm/6 text-zinc-400">{ws.createdAt.split('T')[0]}</p>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <button onClick={() => setEditing(!editing)} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
              {editing ? 'Cancel' : 'Edit'}
            </button>
            <button onClick={handleDelete} className="text-sm/6 font-semibold text-red-600 hover:text-red-500 px-3 py-1.5">
              Delete
            </button>
          </div>
        )}
      </div>

      {editing && (
        <div className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-4 mb-6 space-y-3">
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Caption</label>
            <input value={caption} onChange={e => setCaption(e.target.value)}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={handleSaveMeta} className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Save
          </button>
        </div>
      )}

      <RegionAnnotator
        imageUrl={api.writingSampleImageUrl(wsId)}
        writingSampleId={wsId}
        regions={regions}
        onRegionsChange={loadRegions}
        editable={isAuthenticated}
      />

      {ws.notes && !editing && (
        <div className="mt-6 bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-4">
          <h3 className="text-sm/6 font-medium text-zinc-500 mb-1">Notes</h3>
          <p className="text-sm/6 text-zinc-950 whitespace-pre-wrap">{ws.notes}</p>
        </div>
      )}
    </div>
  )
}
