import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import Autocomplete, { type AutocompleteOption } from '../components/Autocomplete'
import type { Pen, Ink } from '../types'

export default function FillForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [pens, setPens] = useState<Pen[]>([])
  const [inks, setInks] = useState<Ink[]>([])
  const [penId, setPenId] = useState<number | null>(Number(searchParams.get('penId')) || null)
  const [inkId, setInkId] = useState<number | null>(Number(searchParams.get('inkId')) || null)
  const [filledAt, setFilledAt] = useState(new Date().toISOString().split('T')[0]!)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.listPens().then(setPens)
    api.listInks().then(setInks)
  }, [])

  const penOptions: AutocompleteOption[] = pens.map(p => ({
    id: p.id,
    label: `${p.brand} ${p.model}`,
    sublabel: [p.nibSize, p.fillingMechanism].filter(Boolean).join(' / '),
  }))

  const inkOptions: AutocompleteOption[] = inks.map(i => ({
    id: i.id,
    label: `${i.brand} ${i.name}`,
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
      await api.createFill({ penId, inkId, filledAt, notes })
      navigate('/inked')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Fill a Pen</h1>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-stone-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Pen *</label>
          <Autocomplete options={penOptions} value={penId} onChange={setPenId} placeholder="Type to search pens..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Ink *</label>
          <Autocomplete options={inkOptions} value={inkId} onChange={setInkId} placeholder="Type to search inks..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Date Filled</label>
          <input
            type="date"
            value={filledAt}
            onChange={e => setFilledAt(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="bg-stone-800 text-white px-6 py-2 rounded-lg hover:bg-stone-700 transition-colors">
            Fill Pen
          </button>
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
