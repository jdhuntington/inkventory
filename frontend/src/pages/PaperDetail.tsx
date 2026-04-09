import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import type { Paper } from '../types'

export default function PaperDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [paper, setPaper] = useState<Paper | null>(null)

  useEffect(() => {
    api.getPaper(Number(id)).then(setPaper)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${paper?.manufacturer} ${paper?.name}?`)) return
    await api.deletePaper(Number(id))
    navigate('/papers')
  }

  if (!paper) return <div className="text-center py-12 text-stone-400">Loading...</div>

  const details = [
    ['Manufacturer', paper.manufacturer],
    ['Name', paper.name],
    ['Format', paper.format],
    ['Size', paper.size],
    ['Color', paper.color],
    ['Weight', paper.weightGsm ? `${paper.weightGsm} gsm` : ''],
    ['Ruling', paper.ruling],
    ['Tooth', paper.tooth],
    ['Coating', paper.coating],
    ['Acquired', paper.acquiredDate],
  ].filter(([, v]) => v)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">{paper.manufacturer} {paper.name}</h1>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link to={`/papers/${paper.id}/edit`} className="bg-stone-200 px-3 py-1.5 rounded text-sm hover:bg-stone-300 transition-colors">
              Edit
            </Link>
            <button onClick={handleDelete} className="bg-red-100 text-red-700 px-3 py-1.5 rounded text-sm hover:bg-red-200 transition-colors">
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
          <h2 className="text-lg font-semibold text-stone-700 mb-4">Details</h2>
          <dl className="space-y-3">
            {details.map(([label, value]) => (
              <div key={label} className="flex">
                <dt className="w-32 text-sm text-stone-500 shrink-0">{label}</dt>
                <dd className="text-stone-800">{value}</dd>
              </div>
            ))}
          </dl>
          {paper.notes && (
            <div className="mt-4 pt-4 border-t border-stone-100">
              <h3 className="text-sm text-stone-500 mb-1">Notes</h3>
              <p className="text-stone-700 whitespace-pre-wrap">{paper.notes}</p>
            </div>
          )}
        </div>

        <PhotoGallery entityType="papers" entityId={paper.id} />
      </div>
    </div>
  )
}
