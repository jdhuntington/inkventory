import { useState, useRef, useEffect } from 'react'

export interface AutocompleteOption {
  id: number
  label: string
  sublabel?: string
  color?: string
}

interface Props {
  options: AutocompleteOption[]
  value: number | null
  onChange: (id: number | null) => void
  placeholder?: string
  className?: string
}

export default function Autocomplete({ options, value, onChange, placeholder = 'Search...', className = '' }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const selected = options.find(o => o.id === value)

  const filtered = query
    ? options.filter(o =>
        o.label.toLowerCase().includes(query.toLowerCase()) ||
        (o.sublabel?.toLowerCase().includes(query.toLowerCase()))
      )
    : options

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Scroll focused item into view
  useEffect(() => {
    if (focusIndex >= 0 && listRef.current) {
      const items = listRef.current.children
      items[focusIndex]?.scrollIntoView({ block: 'nearest' })
    }
  }, [focusIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setFocusIndex(i => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && focusIndex >= 0 && filtered[focusIndex]) {
      e.preventDefault()
      select(filtered[focusIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  const select = (option: AutocompleteOption) => {
    onChange(option.id)
    setQuery('')
    setOpen(false)
    setFocusIndex(-1)
  }

  const clear = () => {
    onChange(null)
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {selected && !open ? (
        <div className="flex items-center gap-2 px-3 py-1.5 ring-1 ring-zinc-950/10 rounded-lg bg-white min-h-[38px]">
          {selected.color && (
            <div className="w-4 h-4 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: selected.color }} />
          )}
          <span className="text-sm/6 text-zinc-950 truncate flex-1">{selected.label}</span>
          <button
            type="button"
            onClick={clear}
            className="text-zinc-400 hover:text-zinc-600 shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setFocusIndex(-1) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full px-3 py-1.5 text-sm/6 rounded-lg border-0 ring-1 ring-zinc-950/10 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}

      {open && filtered.length > 0 && (
        <div
          ref={listRef}
          className="absolute z-30 left-0 right-0 mt-1 bg-white ring-1 ring-zinc-950/10 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {filtered.map((option, i) => (
            <button
              key={option.id}
              type="button"
              className={`w-full text-left px-3 py-2 flex items-center gap-2 text-sm/6 transition-colors ${
                i === focusIndex ? 'bg-blue-50' : 'hover:bg-zinc-50'
              } ${value === option.id ? 'font-medium text-zinc-950' : 'text-zinc-700'}`}
              onMouseEnter={() => setFocusIndex(i)}
              onClick={() => select(option)}
            >
              {option.color && (
                <div className="w-4 h-4 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: option.color }} />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate">{option.label}</div>
                {option.sublabel && <div className="text-xs text-zinc-400 truncate">{option.sublabel}</div>}
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query && filtered.length === 0 && (
        <div className="absolute z-30 left-0 right-0 mt-1 bg-white ring-1 ring-zinc-950/10 rounded-lg shadow-lg p-3 text-sm/6 text-zinc-400">
          No matches
        </div>
      )}
    </div>
  )
}
