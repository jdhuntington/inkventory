import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Paper } from '../types'

export default function Papers() {
  const { isAuthenticated } = useAuth()
  const [papers, setPapers] = useState<Paper[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.listPapers().then(setPapers)
  }, [])

  const filtered = papers.filter(p =>
    `${p.manufacturer} ${p.name} ${p.format} ${p.ruling}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Papers</h1>
        {isAuthenticated && (
          <Link to="/papers/new" className="bg-stone-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-stone-700 transition-colors">
            Add Paper
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search papers..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
      />

      {filtered.length === 0 ? (
        <p className="text-stone-400 text-center py-12">
          {papers.length === 0 ? 'No papers yet. Add your first one!' : 'No papers match your search.'}
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 text-left text-sm text-stone-500">
                  <th className="px-4 py-3 font-medium">Manufacturer</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Format</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Size</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Weight</th>
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Ruling</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map(paper => (
                  <tr key={paper.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link to={`/papers/${paper.id}`} className="font-medium text-stone-800 hover:text-amber-700">
                        {paper.manufacturer}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/papers/${paper.id}`} className="text-stone-600 hover:text-amber-700">
                        {paper.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden sm:table-cell">{paper.format}</td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden md:table-cell">{paper.size}</td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden md:table-cell">
                      {paper.weightGsm ? `${paper.weightGsm} gsm` : ''}
                    </td>
                    <td className="px-4 py-3 text-stone-500 text-sm hidden lg:table-cell">{paper.ruling}</td>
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
