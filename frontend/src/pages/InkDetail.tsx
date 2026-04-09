import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import type { Ink, Fill } from '../types'

export default function InkDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [ink, setInk] = useState<Ink | null>(null)
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    const inkId = Number(id)
    api.getInk(inkId).then(setInk)
    api.listInkFills(inkId).then(setFills)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${ink?.brand} ${ink?.name}?`)) return
    await api.deleteInk(Number(id))
    navigate('/inks')
  }

  if (!ink) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  const details = [
    ['Brand', ink.brand],
    ['Name', ink.name],
    ['Properties', ink.properties],
    ['Acquired', ink.acquiredDate],
  ].filter(([, v]) => v)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          {ink.colorHex && (
            <div className="w-12 h-12 rounded-full ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: ink.colorHex }} />
          )}
          <div>
            <h1 className="text-lg/8 font-semibold text-zinc-950">{ink.brand} {ink.name}</h1>
            {ink.inUse && <span className="text-sm/6 text-emerald-600">Currently in use</span>}
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link to={`/inks/${ink.id}/edit`} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
              Edit
            </Link>
            <button onClick={handleDelete} className="text-sm/6 font-semibold text-red-600 hover:text-red-500 px-3 py-1.5">
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6">
            <h2 className="text-base/6 font-semibold text-zinc-950 mb-4">Details</h2>
            <dl className="space-y-3">
              {details.map(([label, value]) => (
                <div key={label} className="flex">
                  <dt className="w-32 text-sm/6 text-zinc-500 shrink-0">{label}</dt>
                  <dd className="text-sm/6 text-zinc-950">{value}</dd>
                </div>
              ))}
            </dl>
            {ink.notes && (
              <div className="mt-4 pt-4 border-t border-zinc-950/5">
                <h3 className="text-sm/6 text-zinc-500 mb-1">Notes</h3>
                <p className="text-sm/6 text-zinc-950 whitespace-pre-wrap">{ink.notes}</p>
              </div>
            )}
          </div>

          <PhotoGallery entityType="inks" entityId={ink.id} />
        </div>

        <div className="space-y-6">
          {/* Ink samples */}
          <PhotoGallery entityType="samples" entityId={ink.id} />

          {/* Fill history */}
          <div>
            <h3 className="text-base/6 font-semibold text-zinc-950 mb-3">Used In</h3>
            {fills.length === 0 ? (
              <p className="text-zinc-400 text-sm/6">Not used yet</p>
            ) : (
              <div className="space-y-2">
                {fills.map(fill => (
                  <div key={fill.id} className="bg-white rounded-lg ring-1 ring-zinc-950/5 p-3 flex items-center gap-3">
                    <div className="flex-1">
                      <Link to={`/pens/${fill.penId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {fill.penBrand} {fill.penModel}
                      </Link>
                      <p className="text-xs text-zinc-400">
                        {fill.filledAt}{fill.cleanedAt ? ` — ${fill.cleanedAt}` : ' (active)'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
