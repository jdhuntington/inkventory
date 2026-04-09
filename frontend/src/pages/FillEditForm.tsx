import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import Autocomplete, { type AutocompleteOption } from '../components/Autocomplete'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'
import type { Pen, Ink, Fill } from '../types'

export default function FillEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [pens, setPens] = useState<Pen[]>([])
  const [inks, setInks] = useState<Ink[]>([])
  const [penId, setPenId] = useState<number | null>(null)
  const [inkId, setInkId] = useState<number | null>(null)
  const [filledAt, setFilledAt] = useState('')
  const [cleanedAt, setCleanedAt] = useState('')
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.listPens().then(setPens),
      api.listInks().then(setInks),
      api.getFill(Number(id)).then((fill: Fill) => {
        setPenId(fill.penId)
        setInkId(fill.inkId)
        setFilledAt(fill.filledAt)
        setCleanedAt(fill.cleanedAt)
        setRating(fill.rating)
        setNotes(fill.notes)
      }),
    ]).then(() => setLoading(false))
  }, [id])

  const penOptions: AutocompleteOption[] = pens.map(p => ({
    id: p.id,
    label: [p.brand, p.line, p.model].filter(Boolean).join(' '),
    sublabel: [p.nibSize, p.fillingMechanism].filter(Boolean).join(' / '),
  }))

  const inkOptions: AutocompleteOption[] = inks.map(i => ({
    id: i.id,
    label: [i.brand, i.line, i.name].filter(Boolean).join(' '),
    sublabel: i.properties || undefined,
    color: i.colorHex || undefined,
  }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!penId || !inkId) {
      setError('Pen and ink are required')
      return
    }
    try {
      await api.updateFill(Number(id), { penId, inkId, filledAt, cleanedAt, rating, notes })
      navigate(-1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this fill record?')) return
    await api.deleteFill(Number(id))
    navigate('/fills')
  }

  if (loading) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  return (
    <div className="max-w-2xl mx-auto">
      <Heading>Edit Fill</Heading>
      <Divider className="mt-4 mb-6" />

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm/6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6 space-y-4">
        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Pen *</label>
          <Autocomplete options={penOptions} value={penId} onChange={setPenId} placeholder="Type to search pens..." />
        </div>

        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Ink *</label>
          <Autocomplete options={inkOptions} value={inkId} onChange={setInkId} placeholder="Type to search inks..." />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Date Filled</label>
            <input
              type="date"
              value={filledAt}
              onChange={e => setFilledAt(e.target.value)}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Date Cleaned</label>
            <input
              type="date"
              value={cleanedAt}
              onChange={e => setCleanedAt(e.target.value)}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-zinc-400 mt-1">Leave empty to mark as currently active</p>
          </div>
        </div>

        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-3">
            <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
              Save Changes
            </button>
            <button type="button" onClick={() => navigate(-1)} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
              Cancel
            </button>
          </div>
          <button type="button" onClick={handleDelete} className="text-sm/6 font-semibold text-red-600 hover:text-red-500 px-3 py-1.5">
            Delete
          </button>
        </div>
      </form>
    </div>
  )
}
