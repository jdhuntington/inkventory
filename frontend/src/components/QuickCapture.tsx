import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import Autocomplete, { type AutocompleteOption } from './Autocomplete'
import type { Pen, Ink, Paper } from '../types'

type PhotoType = 'pen' | 'ink' | 'paper' | 'writing-sample'

export default function QuickCapture() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [step, setStep] = useState<'idle' | 'categorize' | 'uploading'>('idle')
  const [photoType, setPhotoType] = useState<PhotoType>('pen')
  const [entityId, setEntityId] = useState<number | null>(null)

  // Data for autocomplete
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

  const handleCapture = () => {
    fileRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setStep('categorize')
    setPhotoType('pen')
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

  const typeButtons: { type: PhotoType; label: string }[] = [
    { type: 'pen', label: 'Pen' },
    { type: 'ink', label: 'Ink' },
    { type: 'paper', label: 'Paper' },
    { type: 'writing-sample', label: 'Writing Sample' },
  ]

  return (
    <>
      {/* Hidden file input with camera capture */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Floating action button */}
      <button
        onClick={handleCapture}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-stone-800 text-white rounded-full shadow-lg hover:bg-stone-700 active:scale-95 transition-all flex items-center justify-center"
        aria-label="Quick capture photo"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {/* Modal */}
      {step !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={close}>
          <div
            className="bg-white w-full sm:max-w-md sm:rounded-xl rounded-t-xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Preview */}
            {preview && (
              <div className="aspect-[4/3] bg-stone-100 sm:rounded-t-xl overflow-hidden">
                <img src={preview} alt="Captured" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-4 space-y-4">
              <h2 className="text-lg font-semibold text-stone-800">What is this?</h2>

              {/* Type selector */}
              <div className="grid grid-cols-2 gap-2">
                {typeButtons.map(({ type, label }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setPhotoType(type); setEntityId(null) }}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      photoType === type
                        ? 'bg-stone-800 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Entity picker (autocomplete) */}
              {photoType !== 'writing-sample' && (
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Which {photoType}?
                  </label>
                  {photoType === 'pen' && (
                    <Autocomplete options={penOptions} value={entityId} onChange={setEntityId} placeholder="Search pens..." />
                  )}
                  {photoType === 'ink' && (
                    <Autocomplete options={inkOptions} value={entityId} onChange={setEntityId} placeholder="Search inks..." />
                  )}
                  {photoType === 'paper' && (
                    <Autocomplete options={paperOptions} value={entityId} onChange={setEntityId} placeholder="Search papers..." />
                  )}
                </div>
              )}

              {photoType === 'writing-sample' && (
                <p className="text-sm text-stone-500">
                  Upload as a writing sample — you can annotate regions with pen, ink, and paper after.
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleUpload}
                  disabled={!canUpload || step === 'uploading'}
                  className="flex-1 bg-stone-800 text-white py-2.5 rounded-lg font-medium hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {step === 'uploading' ? 'Uploading...' : 'Upload'}
                </button>
                <button
                  onClick={close}
                  className="px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-50 transition-colors"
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
