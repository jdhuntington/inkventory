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

  if (!paper) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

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
        <h1 className="text-lg/8 font-semibold text-zinc-950">{paper.manufacturer} {paper.name}</h1>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link to={`/papers/${paper.id}/edit`} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
              Edit
            </Link>
            <button onClick={handleDelete} className="text-sm/6 font-semibold text-red-600 hover:text-red-500 px-3 py-1.5">
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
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
          {paper.notes && (
            <div className="mt-4 pt-4 border-t border-zinc-950/5">
              <h3 className="text-sm/6 text-zinc-500 mb-1">Notes</h3>
              <p className="text-sm/6 text-zinc-950 whitespace-pre-wrap">{paper.notes}</p>
            </div>
          )}
        </div>

        <PhotoGallery entityType="papers" entityId={paper.id} />
      </div>
    </div>
  )
}
