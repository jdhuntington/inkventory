import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function PenForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    brand: '', model: '', nibSize: '', nibMaterial: '',
    color: '', fillingMechanism: '', notes: '', acquiredDate: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      api.getPen(Number(id)).then(pen => setForm({
        brand: pen.brand, model: pen.model, nibSize: pen.nibSize,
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
      <h1 className="text-2xl font-bold text-stone-800 mb-6">{isEdit ? 'Edit Pen' : 'Add Pen'}</h1>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-stone-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Brand *" value={form.brand} onChange={set('brand')} required />
          <Field label="Model *" value={form.model} onChange={set('model')} required />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nib Size" value={form.nibSize} onChange={set('nibSize')} placeholder="e.g., Fine, Medium, Broad" />
          <Field label="Nib Material" value={form.nibMaterial} onChange={set('nibMaterial')} placeholder="e.g., Steel, 14k Gold" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Color" value={form.color} onChange={set('color')} />
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Filling Mechanism</label>
            <select value={form.fillingMechanism} onChange={set('fillingMechanism')}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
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
          <label className="block text-sm font-medium text-stone-700 mb-1">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={3}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="bg-stone-800 text-white px-6 py-2 rounded-lg hover:bg-stone-700 transition-colors">
            {isEdit ? 'Save Changes' : 'Add Pen'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 transition-colors">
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
      <label className="block text-sm font-medium text-stone-700 mb-1">{label}</label>
      <input {...props}
        className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
    </div>
  )
}
