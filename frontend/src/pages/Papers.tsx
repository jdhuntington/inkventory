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
        <h1 className="text-lg/8 font-semibold text-zinc-950">Papers</h1>
        {isAuthenticated && (
          <Link to="/papers/new" className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-zinc-800">
            Add Paper
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search papers..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-3 py-1.5 text-sm/6 rounded-lg border-0 ring-1 ring-zinc-950/10 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {filtered.length === 0 ? (
        <p className="text-zinc-400 text-center py-12 text-sm/6">
          {papers.length === 0 ? 'No papers yet. Add your first one!' : 'No papers match your search.'}
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-950/5 text-left text-sm/6 text-zinc-500">
                  <th className="px-4 py-2.5 font-medium">Manufacturer</th>
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Format</th>
                  <th className="px-4 py-2.5 font-medium hidden md:table-cell">Size</th>
                  <th className="px-4 py-2.5 font-medium hidden md:table-cell">Weight</th>
                  <th className="px-4 py-2.5 font-medium hidden lg:table-cell">Ruling</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-950/5">
                {filtered.map(paper => (
                  <tr key={paper.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <Link to={`/papers/${paper.id}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {paper.manufacturer}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <Link to={`/papers/${paper.id}`} className="text-sm/6 text-zinc-600 hover:text-zinc-950">
                        {paper.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden sm:table-cell">{paper.format}</td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden md:table-cell">{paper.size}</td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden md:table-cell">
                      {paper.weightGsm ? `${paper.weightGsm} gsm` : ''}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden lg:table-cell">{paper.ruling}</td>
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
