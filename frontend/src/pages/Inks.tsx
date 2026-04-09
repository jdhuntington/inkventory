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
        <h1 className="text-2xl font-bold text-stone-800">Inks</h1>
        {isAuthenticated && (
          <Link to="/inks/new" className="bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            Add Ink
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search inks..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
      />

      {filtered.length === 0 ? (
        <p className="text-stone-400 text-center py-12">
          {inks.length === 0 ? 'No inks yet. Add your first one!' : 'No inks match your search.'}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(ink => (
            <Link
              key={ink.id}
              to={`/inks/${ink.id}`}
              className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 hover:shadow-md hover:border-amber-300 transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-full shrink-0 border border-stone-300"
                  style={{ backgroundColor: ink.colorHex || '#ccc' }}
                />
                <div className="min-w-0">
                  <div className="font-medium text-stone-800">{ink.brand}</div>
                  <div className="text-stone-600">{ink.name}</div>
                  {ink.properties && (
                    <div className="text-xs text-stone-400 mt-1">{ink.properties}</div>
                  )}
                  {ink.inUse && (
                    <span className="inline-block mt-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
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
