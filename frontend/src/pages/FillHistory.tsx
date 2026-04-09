import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Fill } from '../types'

export default function FillHistory() {
  const { isAuthenticated } = useAuth()
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    api.listFills().then(setFills)
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg/8 font-semibold text-zinc-950">Fill History</h1>
        {isAuthenticated && (
          <Link to="/fills/new" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Fill a Pen
          </Link>
        )}
      </div>

      {fills.length === 0 ? (
        <p className="text-zinc-400 text-center py-12 text-sm/6">No fills recorded yet</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-950/5 text-left text-sm/6 text-zinc-500">
                  <th className="px-4 py-2.5 font-medium">Pen</th>
                  <th className="px-4 py-2.5 font-medium">Ink</th>
                  <th className="px-4 py-2.5 font-medium">Filled</th>
                  <th className="px-4 py-2.5 font-medium">Cleaned</th>
                  <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-950/5">
                {fills.map(fill => (
                  <tr key={fill.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <Link to={`/pens/${fill.penId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {fill.penBrand} {fill.penModel}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {fill.inkColor && (
                          <div className="w-4 h-4 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: fill.inkColor }} />
                        )}
                        <Link to={`/inks/${fill.inkId}`} className="text-sm/6 text-zinc-600 hover:text-zinc-950">
                          {fill.inkBrand} {fill.inkName}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-sm/6 text-zinc-500">{fill.filledAt}</td>
                    <td className="px-4 py-2.5 text-sm/6">
                      {fill.cleanedAt ? (
                        <span className="text-zinc-500">{fill.cleanedAt}</span>
                      ) : (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-sm/6 text-zinc-400 hidden sm:table-cell max-w-xs truncate">{fill.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
