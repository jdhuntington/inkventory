import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'

export default function InkForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    brand: '', line: '', name: '', colorHex: '', properties: '',
    notes: '', acquiredDate: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      api.getInk(Number(id)).then(ink => setForm({
        brand: ink.brand, line: ink.line, name: ink.name, colorHex: ink.colorHex,
        properties: ink.properties, notes: ink.notes, acquiredDate: ink.acquiredDate,
      }))
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (isEdit) {
        await api.updateInk(Number(id), form)
        navigate(`/inks/${id}`)
      } else {
        const ink = await api.createInk(form)
        navigate(`/inks/${ink.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  return (
    <div className="max-w-2xl mx-auto">
      <Heading>{isEdit ? 'Edit Ink' : 'Add Ink'}</Heading>
      <Divider className="mt-4 mb-6" />

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm/6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Brand *" value={form.brand} onChange={set('brand')} required placeholder="e.g., Pilot, Diamine" />
          <Field label="Line" value={form.line} onChange={set('line')} placeholder="e.g., Iroshizuku, Edelstein" />
          <Field label="Name *" value={form.name} onChange={set('name')} required placeholder="e.g., Kon-peki" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.colorHex || '#000000'}
                onChange={e => setForm(f => ({ ...f, colorHex: e.target.value }))}
                className="w-12 h-9 rounded-lg ring-1 ring-zinc-950/10 cursor-pointer"
              />
              <input
                value={form.colorHex}
                onChange={set('colorHex')}
                placeholder="#1a2b3c"
                className="flex-1 px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <Field label="Properties" value={form.properties} onChange={set('properties')} placeholder="e.g., Shimmer, Sheen, Water-resistant" />
        </div>
        <Field label="Date Acquired" type="date" value={form.acquiredDate} onChange={set('acquiredDate')} />
        <div>
          <label className="block text-sm/6 font-medium text-zinc-950 mb-1">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={3}
            className="w-full px-3 py-1.5 text-sm/6 border border-zinc-950/10 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            {isEdit ? 'Save Changes' : 'Add Ink'}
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
