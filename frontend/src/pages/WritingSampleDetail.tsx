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

  if (!ws) return <div className="text-center py-12 text-stone-400">Loading...</div>

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">{ws.caption || ws.filename}</h1>
          <p className="text-stone-400 text-sm">{ws.createdAt.split('T')[0]}</p>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <button onClick={() => setEditing(!editing)} className="bg-stone-200 px-3 py-1.5 rounded text-sm hover:bg-stone-300 transition-colors">
              {editing ? 'Cancel' : 'Edit'}
            </button>
            <button onClick={handleDelete} className="bg-red-100 text-red-700 px-3 py-1.5 rounded text-sm hover:bg-red-200 transition-colors">
              Delete
            </button>
          </div>
        )}
      </div>

      {editing && (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 mb-6 space-y-3">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Caption</label>
            <input value={caption} onChange={e => setCaption(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <button onClick={handleSaveMeta} className="bg-stone-800 text-white px-4 py-1.5 rounded text-sm hover:bg-stone-700">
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
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-stone-200 p-4">
          <h3 className="text-sm font-medium text-stone-500 mb-1">Notes</h3>
          <p className="text-stone-700 whitespace-pre-wrap">{ws.notes}</p>
        </div>
      )}
    </div>
  )
}
