import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Fill } from '../types'

export default function CurrentlyInked() {
  const { isAuthenticated } = useAuth()
  const [fills, setFills] = useState<Fill[]>([])

  const load = () => api.listFills(true).then(setFills)
  useEffect(() => { load() }, [])

  const handleClean = async (id: number) => {
    await api.cleanFill(id)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg/8 font-semibold text-zinc-950">Currently Inked</h1>
          <p className="text-sm/6 text-zinc-500 mt-1">{fills.length} pen{fills.length !== 1 ? 's' : ''} loaded up</p>
        </div>
        {isAuthenticated && (
          <Link to="/fills/new" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Fill a Pen
          </Link>
        )}
      </div>

      {fills.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-zinc-400 text-sm/6">No pens currently inked</p>
          {isAuthenticated && (
            <Link to="/fills/new" className="inline-block mt-4 text-sm/6 font-semibold text-zinc-950 hover:text-zinc-700">
              Fill one up
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fills.map(fill => (
            <div key={fill.id} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 overflow-hidden hover:shadow-md transition-shadow">
              {/* Color bar */}
              <div className="h-1.5" style={{ backgroundColor: fill.inkColor || '#a1a1aa' }} />
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {fill.inkColor && (
                    <div
                      className="w-10 h-10 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10 mt-0.5"
                      style={{ backgroundColor: fill.inkColor }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link to={`/pens/${fill.penId}`} className="block text-sm/6 font-semibold text-zinc-950 hover:text-zinc-700 transition-colors">
                      {fill.penBrand} {fill.penModel}
                    </Link>
                    <Link to={`/inks/${fill.inkId}`} className="block text-sm/6 text-zinc-500 hover:text-zinc-950 transition-colors">
                      {fill.inkBrand} {fill.inkName}
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-zinc-400">Filled {fill.filledAt}</span>
                  {isAuthenticated && (
                    <button
                      onClick={() => handleClean(fill.id)}
                      className="rounded-lg bg-white px-2 py-1 text-xs font-medium text-zinc-950 ring-1 ring-inset ring-zinc-950/10 hover:bg-zinc-50 transition-colors"
                    >
                      Clean
                    </button>
                  )}
                </div>

                {fill.notes && (
                  <p className="mt-2 text-sm/6 text-zinc-500 border-t border-zinc-950/5 pt-2">{fill.notes}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
