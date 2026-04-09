import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import Autocomplete, { type AutocompleteOption } from '../components/Autocomplete'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'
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
      await api.createFill({ penId, inkId, filledAt, notes })
      navigate('/inked')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Heading>Fill a Pen</Heading>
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
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Fill Pen
          </button>
          <button type="button" onClick={() => navigate(-1)} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
