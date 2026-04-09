import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'

export default function PaperForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    manufacturer: '', name: '', format: '', size: '', color: '',
    weightGsm: 0, ruling: '', tooth: '', coating: '', notes: '', acquiredDate: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      api.getPaper(Number(id)).then(p => setForm({
        manufacturer: p.manufacturer, name: p.name, format: p.format,
        size: p.size, color: p.color, weightGsm: p.weightGsm,
        ruling: p.ruling, tooth: p.tooth, coating: p.coating,
        notes: p.notes, acquiredDate: p.acquiredDate,
      }))
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (isEdit) {
        await api.updatePaper(Number(id), form)
        navigate(`/papers/${id}`)
      } else {
        const paper = await api.createPaper(form)
        navigate(`/papers/${paper.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: field === 'weightGsm' ? Number(e.target.value) : e.target.value }))

  return (
    <div className="max-w-2xl mx-auto">
      <Heading>{isEdit ? 'Edit Paper' : 'Add Paper'}</Heading>
      <Divider className="mt-4 mb-6" />

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm/6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Manufacturer *" value={form.manufacturer} onChange={set('manufacturer')} required placeholder="e.g., Tomoe River, Rhodia" />
          <Field label="Name *" value={form.name} onChange={set('name')} required placeholder="e.g., 52gsm, dotPad No. 16" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Format</label>
            <select value={form.format} onChange={set('format')}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select...</option>
              <option>Notebook</option>
              <option>Notepad</option>
              <option>Loose Leaf</option>
              <option>Notecard</option>
              <option>Journal</option>
              <option>Planner</option>
              <option>Stationery</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Size</label>
            <select value={form.size} onChange={set('size')}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select...</option>
              <option>A4</option>
              <option>A5</option>
              <option>A6</option>
              <option>B5</option>
              <option>B6</option>
              <option>Letter</option>
              <option>Half Letter</option>
              <option>Pocket</option>
              <option>Traveler's</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Color" value={form.color} onChange={set('color')} placeholder="e.g., White, Cream, Ivory" />
          <Field label="Weight (gsm)" type="number" value={form.weightGsm || ''} onChange={set('weightGsm')} placeholder="e.g., 52, 80, 90" />
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Ruling</label>
            <select value={form.ruling} onChange={set('ruling')}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select...</option>
              <option>Blank</option>
              <option>Lined</option>
              <option>Dot Grid</option>
              <option>Grid</option>
              <option>French Ruled</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Tooth" value={form.tooth} onChange={set('tooth')} placeholder="e.g., Smooth, Textured, Vellum" />
          <Field label="Coating" value={form.coating} onChange={set('coating')} placeholder="e.g., FP-friendly, Coated" />
        </div>
        <Field label="Date Acquired" type="date" value={form.acquiredDate} onChange={set('acquiredDate')} />
        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={3}
            className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            {isEdit ? 'Save Changes' : 'Add Paper'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="rounded-lg bg-white px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm/6 font-medium text-zinc-950 mb-1">{label}</label>
      <input {...props}
        className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  )
}
