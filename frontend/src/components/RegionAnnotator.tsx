import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Autocomplete, { type AutocompleteOption } from './Autocomplete'
import type { SampleRegion, Pen, Ink, Paper } from '../types'

interface Props {
  imageUrl: string
  writingSampleId: number
  regions: SampleRegion[]
  onRegionsChange: () => void
  editable: boolean
}

// Colors for region outlines, cycled per region
const REGION_COLORS = [
  '#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
]

export default function RegionAnnotator({ imageUrl, writingSampleId, regions, onRegionsChange, editable }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null)
  const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null)
  const [selectedRegion, setSelectedRegion] = useState<number | null>(null)
  const [editingRegion, setEditingRegion] = useState<SampleRegion | null>(null)
  const [hoveredRegion, setHoveredRegion] = useState<number | null>(null)

  // Data for dropdowns
  const [pens, setPens] = useState<Pen[]>([])
  const [inks, setInks] = useState<Ink[]>([])
  const [papers, setPapers] = useState<Paper[]>([])

  useEffect(() => {
    api.listPens().then(setPens)
    api.listInks().then(setInks)
    api.listPapers().then(setPapers)
  }, [])

  const getPct = useCallback((e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    }
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!editable || !drawing) return
    e.preventDefault()
    setDrawStart(getPct(e))
    setDrawCurrent(getPct(e))
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!drawStart) return
    e.preventDefault()
    setDrawCurrent(getPct(e))
  }

  const handleMouseUp = async () => {
    if (!drawStart || !drawCurrent) return
    const x = Math.min(drawStart.x, drawCurrent.x)
    const y = Math.min(drawStart.y, drawCurrent.y)
    const w = Math.abs(drawCurrent.x - drawStart.x)
    const h = Math.abs(drawCurrent.y - drawStart.y)

    setDrawStart(null)
    setDrawCurrent(null)

    // Ignore tiny accidental drags
    if (w < 2 && h < 2) return

    const region = await api.createSampleRegion(writingSampleId, {
      xPct: x, yPct: y, wPct: w, hPct: h,
    })
    onRegionsChange()
    setDrawing(false)
    setEditingRegion(region)
    setSelectedRegion(region.id)
  }

  const handleSaveRegion = async () => {
    if (!editingRegion) return
    await api.updateSampleRegion(writingSampleId, editingRegion.id, editingRegion)
    onRegionsChange()
    setEditingRegion(null)
    setSelectedRegion(null)
  }

  const handleDeleteRegion = async (id: number) => {
    if (!confirm('Delete this region?')) return
    await api.deleteSampleRegion(writingSampleId, id)
    onRegionsChange()
    if (selectedRegion === id) {
      setSelectedRegion(null)
      setEditingRegion(null)
    }
  }

  const startEditRegion = (region: SampleRegion) => {
    setSelectedRegion(region.id)
    setEditingRegion({ ...region })
    setDrawing(false)
  }

  const drawRect = drawStart && drawCurrent ? {
    x: Math.min(drawStart.x, drawCurrent.x),
    y: Math.min(drawStart.y, drawCurrent.y),
    w: Math.abs(drawCurrent.x - drawStart.x),
    h: Math.abs(drawCurrent.y - drawStart.y),
  } : null

  return (
    <div>
      {/* Toolbar */}
      {editable && (
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => { setDrawing(!drawing); setSelectedRegion(null); setEditingRegion(null) }}
            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              drawing
                ? 'bg-amber-500 text-white'
                : 'bg-stone-200 hover:bg-stone-300 text-stone-700'
            }`}
          >
            {drawing ? 'Drawing... (click & drag)' : 'Draw Region'}
          </button>
          <span className="text-xs text-stone-400">
            {regions.length} region{regions.length !== 1 ? 's' : ''} tagged
          </span>
        </div>
      )}

      {/* Image with overlay regions */}
      <div
        ref={containerRef}
        className={`relative rounded-lg overflow-hidden bg-stone-100 select-none ${drawing ? 'cursor-crosshair' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => { setDrawStart(null); setDrawCurrent(null) }}
      >
        <img src={imageUrl} alt="" className="w-full block" draggable={false} />

        {/* Existing regions */}
        {regions.map((r, i) => {
          const color = REGION_COLORS[i % REGION_COLORS.length]!
          const isSelected = selectedRegion === r.id
          const isHovered = hoveredRegion === r.id
          return (
            <div
              key={r.id}
              className="absolute transition-opacity"
              style={{
                left: `${r.xPct}%`, top: `${r.yPct}%`,
                width: `${r.wPct}%`, height: `${r.hPct}%`,
                border: `2px solid ${color}`,
                backgroundColor: isSelected || isHovered ? `${color}20` : 'transparent',
                cursor: editable ? 'pointer' : 'default',
                zIndex: isSelected ? 10 : 1,
              }}
              onClick={(e) => { e.stopPropagation(); if (editable) startEditRegion(r); else setSelectedRegion(isSelected ? null : r.id) }}
              onMouseEnter={() => setHoveredRegion(r.id)}
              onMouseLeave={() => setHoveredRegion(null)}
            >
              {/* Label badge */}
              <div
                className="absolute -top-5 left-0 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-t whitespace-nowrap"
                style={{ backgroundColor: color }}
              >
                {i + 1}
              </div>

              {/* Tooltip on hover (read-only mode) */}
              {isHovered && !editable && (
                <div className="absolute -bottom-1 left-0 translate-y-full z-20 bg-white border border-stone-200 rounded-lg shadow-lg p-2 text-xs w-48">
                  <RegionSummary region={r} />
                </div>
              )}
            </div>
          )
        })}

        {/* Active drawing rectangle */}
        {drawRect && (
          <div
            className="absolute border-2 border-dashed border-amber-500 bg-amber-500/10 pointer-events-none"
            style={{
              left: `${drawRect.x}%`, top: `${drawRect.y}%`,
              width: `${drawRect.w}%`, height: `${drawRect.h}%`,
            }}
          />
        )}
      </div>

      {/* Region list + editor */}
      <div className="mt-4 space-y-3">
        {regions.map((r, i) => {
          const color = REGION_COLORS[i % REGION_COLORS.length]!
          const isSelected = selectedRegion === r.id

          return (
            <div
              key={r.id}
              className={`bg-white rounded-lg border p-3 transition-colors ${
                isSelected ? 'border-amber-400 shadow-md' : 'border-stone-200'
              }`}
              onMouseEnter={() => setHoveredRegion(r.id)}
              onMouseLeave={() => setHoveredRegion(null)}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="font-medium text-sm text-stone-700">Region {i + 1}</span>
                <div className="flex-1" />
                {editable && (
                  <>
                    <button
                      onClick={() => isSelected ? (setSelectedRegion(null), setEditingRegion(null)) : startEditRegion(r)}
                      className="text-xs text-stone-500 hover:text-stone-700"
                    >
                      {isSelected ? 'Close' : 'Edit'}
                    </button>
                    <button onClick={() => handleDeleteRegion(r.id)} className="text-xs text-red-500 hover:text-red-700">
                      Delete
                    </button>
                  </>
                )}
              </div>

              {isSelected && editingRegion ? (
                <RegionEditor
                  region={editingRegion}
                  onChange={setEditingRegion}
                  onSave={handleSaveRegion}
                  pens={pens}
                  inks={inks}
                  papers={papers}
                />
              ) : (
                <RegionSummary region={r} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function RegionSummary({ region }: { region: SampleRegion }) {
  const parts: { label: string; value: string; to?: string }[] = []
  if (region.penBrand || region.penModel) {
    parts.push({ label: 'Pen', value: `${region.penBrand} ${region.penModel}`.trim(), to: region.penId ? `/pens/${region.penId}` : undefined })
  }
  if (region.inkBrand || region.inkName) {
    parts.push({ label: 'Ink', value: `${region.inkBrand} ${region.inkName}`.trim(), to: region.inkId ? `/inks/${region.inkId}` : undefined })
  }
  if (region.paperMfr || region.paperName) {
    parts.push({ label: 'Paper', value: `${region.paperMfr} ${region.paperName}`.trim(), to: region.paperId ? `/papers/${region.paperId}` : undefined })
  }
  if (region.nibDescription) {
    parts.push({ label: 'Nib', value: region.nibDescription })
  }

  if (parts.length === 0 && !region.notes) {
    return <p className="text-stone-400 text-xs italic">No details tagged yet</p>
  }

  return (
    <div className="space-y-1 text-xs">
      {parts.map(p => (
        <div key={p.label} className="flex gap-2">
          <span className="text-stone-400 w-12 shrink-0">{p.label}</span>
          {p.to ? (
            <Link to={p.to} className="text-stone-700 hover:text-amber-700">{p.value}</Link>
          ) : (
            <span className="text-stone-700">{p.value}</span>
          )}
        </div>
      ))}
      {region.notes && <p className="text-stone-500 mt-1">{region.notes}</p>}
    </div>
  )
}

function RegionEditor({ region, onChange, onSave, pens, inks, papers }: {
  region: SampleRegion
  onChange: (r: SampleRegion) => void
  onSave: () => void
  pens: Pen[]
  inks: Ink[]
  papers: Paper[]
}) {
  const penOptions: AutocompleteOption[] = pens.map(p => ({
    id: p.id, label: `${p.brand} ${p.model}`,
    sublabel: [p.nibSize, p.fillingMechanism].filter(Boolean).join(' / '),
  }))
  const inkOptions: AutocompleteOption[] = inks.map(i => ({
    id: i.id, label: `${i.brand} ${i.name}`, color: i.colorHex || undefined,
  }))
  const paperOptions: AutocompleteOption[] = papers.map(p => ({
    id: p.id, label: `${p.manufacturer} ${p.name}`,
    sublabel: [p.format, p.ruling, p.weightGsm ? `${p.weightGsm}gsm` : ''].filter(Boolean).join(' / '),
  }))

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-stone-500 mb-0.5">Pen</label>
          <Autocomplete options={penOptions} value={region.penId} onChange={id => onChange({ ...region, penId: id })} placeholder="Search pens..." />
        </div>
        <div>
          <label className="block text-xs text-stone-500 mb-0.5">Ink</label>
          <Autocomplete options={inkOptions} value={region.inkId} onChange={id => onChange({ ...region, inkId: id })} placeholder="Search inks..." />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-stone-500 mb-0.5">Paper</label>
          <Autocomplete options={paperOptions} value={region.paperId} onChange={id => onChange({ ...region, paperId: id })} placeholder="Search papers..." />
        </div>
        <div>
          <label className="block text-xs text-stone-500 mb-0.5">Nib</label>
          <input
            value={region.nibDescription}
            onChange={e => onChange({ ...region, nibDescription: e.target.value })}
            placeholder="e.g., Fine, 0.5mm stub"
            className="w-full px-2 py-1.5 text-sm border border-stone-300 rounded focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs text-stone-500 mb-0.5">Notes</label>
        <input
          value={region.notes}
          onChange={e => onChange({ ...region, notes: e.target.value })}
          className="w-full px-2 py-1.5 text-sm border border-stone-300 rounded focus:outline-none focus:ring-1 focus:ring-amber-400"
        />
      </div>
      <button onClick={onSave} className="bg-stone-800 text-white px-3 py-1 rounded text-sm hover:bg-stone-700">
        Save Region
      </button>
    </div>
  )
}
