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
        <h1 className="text-2xl font-bold text-stone-800">Fill History</h1>
        {isAuthenticated && (
          <Link to="/fills/new" className="bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            Fill a Pen
          </Link>
        )}
      </div>

      {fills.length === 0 ? (
        <p className="text-stone-400 text-center py-12">No fills recorded yet</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 text-left text-sm text-stone-500">
                  <th className="px-4 py-3 font-medium">Pen</th>
                  <th className="px-4 py-3 font-medium">Ink</th>
                  <th className="px-4 py-3 font-medium">Filled</th>
                  <th className="px-4 py-3 font-medium">Cleaned</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {fills.map(fill => (
                  <tr key={fill.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link to={`/pens/${fill.penId}`} className="text-stone-800 hover:text-amber-700 font-medium text-sm">
                        {fill.penBrand} {fill.penModel}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {fill.inkColor && (
                          <div className="w-4 h-4 rounded-full shrink-0 border border-stone-300" style={{ backgroundColor: fill.inkColor }} />
                        )}
                        <Link to={`/inks/${fill.inkId}`} className="text-stone-600 hover:text-amber-700 text-sm">
                          {fill.inkBrand} {fill.inkName}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-500">{fill.filledAt}</td>
                    <td className="px-4 py-3 text-sm">
                      {fill.cleanedAt ? (
                        <span className="text-stone-500">{fill.cleanedAt}</span>
                      ) : (
                        <span className="text-emerald-600 font-medium">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-400 hidden sm:table-cell max-w-xs truncate">{fill.notes}</td>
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
