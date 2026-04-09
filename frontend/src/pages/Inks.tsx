import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Ink } from '../types'

export default function Inks() {
  const { isAuthenticated } = useAuth()
  const [inks, setInks] = useState<Ink[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.listInks().then(setInks)
  }, [])

  const filtered = inks.filter(i =>
    `${i.brand} ${i.name} ${i.properties}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg/8 font-semibold text-zinc-950">Inks</h1>
        {isAuthenticated && (
          <Link to="/inks/new" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Add Ink
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search inks..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-3 py-1.5 text-sm/6 rounded-lg border-0 ring-1 ring-zinc-950/10 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {filtered.length === 0 ? (
        <p className="text-zinc-400 text-center py-12 text-sm/6">
          {inks.length === 0 ? 'No inks yet. Add your first one!' : 'No inks match your search.'}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(ink => (
            <Link
              key={ink.id}
              to={`/inks/${ink.id}`}
              className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-4 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10"
                  style={{ backgroundColor: ink.colorHex || '#ccc' }}
                />
                <div className="min-w-0">
                  <div className="text-sm/6 font-medium text-zinc-950">{ink.brand}</div>
                  <div className="text-sm/6 text-zinc-600">{ink.name}</div>
                  {ink.properties && (
                    <div className="text-xs text-zinc-400 mt-1">{ink.properties}</div>
                  )}
                  {ink.inUse && (
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 mt-1">
                      In Use
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
