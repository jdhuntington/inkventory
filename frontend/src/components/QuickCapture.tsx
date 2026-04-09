import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import Autocomplete, { type AutocompleteOption } from './Autocomplete'
import type { Pen, Ink, Paper } from '../types'

type PhotoType = 'writing-sample' | 'pen' | 'ink' | 'paper'

export default function QuickCapture() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [step, setStep] = useState<'idle' | 'categorize' | 'uploading'>('idle')
  const [photoType, setPhotoType] = useState<PhotoType>('writing-sample')
  const [entityId, setEntityId] = useState<number | null>(null)

  const [pens, setPens] = useState<Pen[]>([])
  const [inks, setInks] = useState<Ink[]>([])
  const [papers, setPapers] = useState<Paper[]>([])

  useEffect(() => {
    if (isAuthenticated) {
      api.listPens().then(setPens)
      api.listInks().then(setInks)
      api.listPapers().then(setPapers)
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return null

  const penOptions: AutocompleteOption[] = pens.map(p => ({
    id: p.id, label: `${p.brand} ${p.model}`, sublabel: [p.nibSize, p.fillingMechanism].filter(Boolean).join(' / '),
  }))
  const inkOptions: AutocompleteOption[] = inks.map(i => ({
    id: i.id, label: `${i.brand} ${i.name}`, color: i.colorHex || undefined,
  }))
  const paperOptions: AutocompleteOption[] = papers.map(p => ({
    id: p.id, label: `${p.manufacturer} ${p.name}`, sublabel: [p.format, p.ruling, p.weightGsm ? `${p.weightGsm}gsm` : ''].filter(Boolean).join(' / '),
  }))

  const handleCapture = () => fileRef.current?.click()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setStep('categorize')
    setPhotoType('writing-sample')
    setEntityId(null)
    e.target.value = ''
  }

  const handleUpload = async () => {
    if (!file) return
    setStep('uploading')
    try {
      if (photoType === 'writing-sample') {
        const ws = await api.createWritingSample(file)
        close()
        navigate(`/writing-samples/${ws.id}`)
        return
      }
      if (!entityId) return
      const typeMap: Record<string, string> = { pen: 'pens', ink: 'inks', paper: 'papers' }
      await api.uploadPhoto(typeMap[photoType]!, entityId, file)
      close()
      navigate(`/${typeMap[photoType]}/${entityId}`)
    } catch {
      setStep('categorize')
    }
  }

  const close = () => {
    setStep('idle')
    setFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setEntityId(null)
  }

  const canUpload = photoType === 'writing-sample' || entityId !== null

  return (
    <>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />

      {/* FAB */}
      <button
        onClick={handleCapture}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-zinc-900 text-white rounded-full shadow-lg hover:bg-zinc-800 active:scale-95 transition-all flex items-center justify-center"
        aria-label="Quick capture photo"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
        </svg>
      </button>

      {/* Modal */}
      {step !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center" onClick={close}>
          <div
            className="bg-white w-full sm:max-w-md sm:rounded-xl rounded-t-xl max-h-[90vh] overflow-y-auto shadow-xl ring-1 ring-zinc-950/5"
            onClick={e => e.stopPropagation()}
          >
            {preview && (
              <div className="aspect-[4/3] bg-zinc-100 sm:rounded-t-xl overflow-hidden">
                <img src={preview} alt="Captured" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-5 space-y-4">
              <h2 className="text-base/6 font-semibold text-zinc-950">What is this?</h2>

              <div className="grid grid-cols-2 gap-2">
                {([
                  ['writing-sample', 'Writing Sample'],
                  ['pen', 'Pen Photo'],
                  ['ink', 'Ink Photo'],
                  ['paper', 'Paper Photo'],
                ] as const).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setPhotoType(type); setEntityId(null) }}
                    className={`px-3 py-2 rounded-lg text-sm/6 font-medium transition-colors ring-1 ring-inset ${
                      photoType === type
                        ? 'bg-zinc-900 text-white ring-zinc-900'
                        : 'bg-white text-zinc-700 ring-zinc-950/10 hover:bg-zinc-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {photoType !== 'writing-sample' && (
                <div>
                  <label className="block text-sm/6 font-medium text-zinc-950 mb-1.5">
                    Which {photoType}?
                  </label>
                  {photoType === 'pen' && <Autocomplete options={penOptions} value={entityId} onChange={setEntityId} placeholder="Type to search pens..." />}
                  {photoType === 'ink' && <Autocomplete options={inkOptions} value={entityId} onChange={setEntityId} placeholder="Type to search inks..." />}
                  {photoType === 'paper' && <Autocomplete options={paperOptions} value={entityId} onChange={setEntityId} placeholder="Type to search papers..." />}
                </div>
              )}

              {photoType === 'writing-sample' && (
                <p className="text-sm/6 text-zinc-500">
                  Upload as a writing sample. You can annotate regions with pen, ink, and paper after.
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleUpload}
                  disabled={!canUpload || step === 'uploading'}
                  className="flex-1 rounded-lg bg-zinc-900 px-3.5 py-2.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {step === 'uploading' ? 'Uploading...' : 'Upload'}
                </button>
                <button
                  onClick={close}
                  className="rounded-lg bg-white px-3.5 py-2.5 text-sm/6 font-semibold text-zinc-950 shadow-sm ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
