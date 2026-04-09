import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'

export default function PenForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    brand: '', line: '', model: '', nibSize: '', nibMaterial: '',
    color: '', fillingMechanism: '', notes: '', acquiredDate: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      api.getPen(Number(id)).then(pen => setForm({
        brand: pen.brand, line: pen.line, model: pen.model, nibSize: pen.nibSize,
        nibMaterial: pen.nibMaterial, color: pen.color,
        fillingMechanism: pen.fillingMechanism, notes: pen.notes,
        acquiredDate: pen.acquiredDate,
      }))
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (isEdit) {
        await api.updatePen(Number(id), form)
        navigate(`/pens/${id}`)
      } else {
        const pen = await api.createPen(form)
        navigate(`/pens/${pen.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  return (
    <div className="max-w-2xl mx-auto">
      <Heading>{isEdit ? 'Edit Pen' : 'Add Pen'}</Heading>
      <Divider className="mt-4 mb-6" />

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm/6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Brand *" value={form.brand} onChange={set('brand')} required />
          <Field label="Line" value={form.line} onChange={set('line')} placeholder="e.g., Namiki, Souveran" />
          <Field label="Model *" value={form.model} onChange={set('model')} required />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nib Size" value={form.nibSize} onChange={set('nibSize')} placeholder="e.g., Fine, Medium, Broad" />
          <Field label="Nib Material" value={form.nibMaterial} onChange={set('nibMaterial')} placeholder="e.g., Steel, 14k Gold" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Color" value={form.color} onChange={set('color')} />
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Filling Mechanism</label>
            <select value={form.fillingMechanism} onChange={set('fillingMechanism')}
              className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select...</option>
              <option>Cartridge/Converter</option>
              <option>Piston</option>
              <option>Vacuum</option>
              <option>Lever</option>
              <option>Button</option>
              <option>Eyedropper</option>
              <option>Crescent</option>
              <option>Pneumatic</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        <Field label="Date Acquired" type="date" value={form.acquiredDate} onChange={set('acquiredDate')} />
        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={3}
            className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            {isEdit ? 'Save Changes' : 'Add Pen'}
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
