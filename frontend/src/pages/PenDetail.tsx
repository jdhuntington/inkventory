import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import type { Pen, Fill } from '../types'

export default function PenDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [pen, setPen] = useState<Pen | null>(null)
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    const penId = Number(id)
    api.getPen(penId).then(setPen)
    api.listPenFills(penId).then(setFills)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${pen?.brand} ${pen?.model}?`)) return
    await api.deletePen(Number(id))
    navigate('/pens')
  }

  if (!pen) return <div className="text-center py-12 text-stone-400">Loading...</div>

  const details = [
    ['Brand', pen.brand],
    ['Model', pen.model],
    ['Nib Size', pen.nibSize],
    ['Nib Material', pen.nibMaterial],
    ['Color', pen.color],
    ['Filling Mechanism', pen.fillingMechanism],
    ['Acquired', pen.acquiredDate],
  ].filter(([, v]) => v)

  const activeFills = fills.filter(f => !f.cleanedAt)
  const pastFills = fills.filter(f => f.cleanedAt)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">{pen.brand} {pen.model}</h1>
          {pen.currentInk && (
            <p className="text-emerald-600 mt-1">Currently inked: {pen.currentInk}</p>
          )}
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link to={`/pens/${pen.id}/edit`} className="bg-stone-200 px-3 py-1.5 rounded text-sm hover:bg-stone-300 transition-colors">
              Edit
            </Link>
            <button onClick={handleDelete} className="bg-red-100 text-red-700 px-3 py-1.5 rounded text-sm hover:bg-red-200 transition-colors">
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
            <h2 className="text-lg font-semibold text-stone-700 mb-4">Details</h2>
            <dl className="space-y-3">
              {details.map(([label, value]) => (
                <div key={label} className="flex">
                  <dt className="w-40 text-sm text-stone-500 shrink-0">{label}</dt>
                  <dd className="text-stone-800">{value}</dd>
                </div>
              ))}
            </dl>
            {pen.notes && (
              <div className="mt-4 pt-4 border-t border-stone-100">
                <h3 className="text-sm text-stone-500 mb-1">Notes</h3>
                <p className="text-stone-700 whitespace-pre-wrap">{pen.notes}</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <PhotoGallery entityType="pens" entityId={pen.id} />
        </div>
      </div>

      {/* Fill history */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-stone-700">Ink History</h2>
          {isAuthenticated && (
            <Link
              to={`/fills/new?penId=${pen.id}`}
              className="bg-stone-200 px-3 py-1.5 rounded text-sm hover:bg-stone-300 transition-colors"
            >
              Fill This Pen
            </Link>
          )}
        </div>

        {activeFills.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-emerald-600 mb-2">Active</h3>
            {activeFills.map(fill => (
              <FillRow key={fill.id} fill={fill} isAuthenticated={isAuthenticated} onClean={() => {
                api.cleanFill(fill.id).then(() => {
                  api.listPenFills(Number(id)).then(setFills)
                  api.getPen(Number(id)).then(setPen)
                })
              }} />
            ))}
          </div>
        )}

        {pastFills.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-stone-500 mb-2">Previous</h3>
            {pastFills.map(fill => (
              <FillRow key={fill.id} fill={fill} isAuthenticated={isAuthenticated} />
            ))}
          </div>
        )}

        {fills.length === 0 && (
          <p className="text-stone-400 text-sm italic">No fill history yet</p>
        )}
      </div>
    </div>
  )
}

function FillRow({ fill, isAuthenticated, onClean }: { fill: Fill; isAuthenticated: boolean; onClean?: () => void }) {
  return (
    <div className="bg-white rounded-lg border border-stone-200 p-3 mb-2 flex items-center gap-3">
      {fill.inkColor && (
        <div className="w-6 h-6 rounded-full shrink-0 border border-stone-300" style={{ backgroundColor: fill.inkColor }} />
      )}
      <div className="flex-1 min-w-0">
        <Link to={`/inks/${fill.inkId}`} className="font-medium text-stone-800 hover:text-amber-700 text-sm">
          {fill.inkBrand} {fill.inkName}
        </Link>
        <p className="text-xs text-stone-400">
          {fill.filledAt}{fill.cleanedAt ? ` — ${fill.cleanedAt}` : ''}
        </p>
      </div>
      {isAuthenticated && !fill.cleanedAt && onClean && (
        <button onClick={onClean} className="text-xs bg-stone-100 px-2 py-1 rounded hover:bg-stone-200 transition-colors">
          Clean
        </button>
      )}
    </div>
  )
}
