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
          <h1 className="text-2xl font-bold text-stone-800">Currently Inked</h1>
          <p className="text-stone-500 text-sm mt-1">{fills.length} pen{fills.length !== 1 ? 's' : ''} loaded up</p>
        </div>
        {isAuthenticated && (
          <Link to="/fills/new" className="bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            Fill a Pen
          </Link>
        )}
      </div>

      {fills.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-stone-400 text-lg">No pens currently inked</p>
          {isAuthenticated && (
            <Link to="/fills/new" className="inline-block mt-4 text-amber-700 hover:text-amber-800 font-medium">
              Fill one up
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fills.map(fill => (
            <div key={fill.id} className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden hover:shadow-md transition-shadow">
              {/* Color bar */}
              <div className="h-2" style={{ backgroundColor: fill.inkColor || '#a8a29e' }} />
              <div className="p-5">
                <div className="flex items-start gap-3">
                  {fill.inkColor && (
                    <div
                      className="w-10 h-10 rounded-full shrink-0 border border-stone-200 mt-0.5"
                      style={{ backgroundColor: fill.inkColor }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link to={`/pens/${fill.penId}`} className="block font-semibold text-stone-800 hover:text-amber-700 transition-colors">
                      {fill.penBrand} {fill.penModel}
                    </Link>
                    <Link to={`/inks/${fill.inkId}`} className="block text-sm text-stone-500 hover:text-amber-700 transition-colors">
                      {fill.inkBrand} {fill.inkName}
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-stone-400">Filled {fill.filledAt}</span>
                  {isAuthenticated && (
                    <button
                      onClick={() => handleClean(fill.id)}
                      className="text-xs bg-stone-100 hover:bg-stone-200 px-3 py-1 rounded-full transition-colors"
                    >
                      Clean
                    </button>
                  )}
                </div>

                {fill.notes && (
                  <p className="mt-2 text-sm text-stone-500 border-t border-stone-100 pt-2">{fill.notes}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
