import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Pen } from '../types'

export default function Pens() {
  const { isAuthenticated } = useAuth()
  const [pens, setPens] = useState<Pen[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.listPens().then(setPens)
  }, [])

  const filtered = pens.filter(p =>
    `${p.brand} ${p.model} ${p.nibSize} ${p.color}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Pens</h1>
        {isAuthenticated && (
          <Link to="/pens/new" className="bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            Add Pen
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search pens..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
      />

      {filtered.length === 0 ? (
        <p className="text-stone-400 text-center py-12">
          {pens.length === 0 ? 'No pens yet. Add your first one!' : 'No pens match your search.'}
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 text-left text-sm text-stone-500">
                  <th className="px-4 py-3 font-medium">Brand</th>
                  <th className="px-4 py-3 font-medium">Model</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Nib</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Filling</th>
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Currently Inked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map(pen => (
                  <tr key={pen.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link to={`/pens/${pen.id}`} className="font-medium text-stone-800 hover:text-amber-700">
                        {pen.brand}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/pens/${pen.id}`} className="text-stone-600 hover:text-amber-700">
                        {pen.model}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden sm:table-cell">
                      {[pen.nibSize, pen.nibMaterial].filter(Boolean).join(' ')}
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden md:table-cell">{pen.fillingMechanism}</td>
                    <td className="px-4 py-3 text-sm hidden lg:table-cell">
                      {pen.currentInk ? (
                        <span className="text-emerald-600">{pen.currentInk}</span>
                      ) : (
                        <span className="text-stone-300">---</span>
                      )}
                    </td>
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
