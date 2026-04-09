import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'
import { Badge } from '../catalyst/badge'
import { Button } from '../catalyst/button'
import type { Pen } from '../types'

export default function Pens() {
  const { isAuthenticated } = useAuth()
  const [pens, setPens] = useState<Pen[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.listPens().then(setPens)
  }, [])

  const filtered = pens.filter(p =>
    `${p.brand} ${p.line} ${p.model} ${p.nibSize} ${p.color}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-end justify-between">
        <Heading>Pens</Heading>
        {isAuthenticated && (
          <Button href="/pens/new">Add Pen</Button>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

      <input
        type="text"
        placeholder="Search pens..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-6 px-3 py-1.5 text-sm/6 rounded-lg border-0 ring-1 ring-zinc-950/10 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {filtered.length === 0 ? (
        <p className="text-zinc-400 text-center py-12 text-sm/6">
          {pens.length === 0 ? 'No pens yet. Add your first one!' : 'No pens match your search.'}
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-950/5 text-left text-sm/6 text-zinc-500">
                  <th className="px-4 py-2.5 font-medium">Brand</th>
                  <th className="px-4 py-2.5 font-medium">Model</th>
                  <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Nib</th>
                  <th className="px-4 py-2.5 font-medium hidden md:table-cell">Filling</th>
                  <th className="px-4 py-2.5 font-medium hidden lg:table-cell">Currently Inked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-950/5">
                {filtered.map(pen => (
                  <tr key={pen.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <Link to={`/pens/${pen.id}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {pen.brand}{pen.line ? ` ${pen.line}` : ''}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <Link to={`/pens/${pen.id}`} className="text-sm/6 text-zinc-600 hover:text-zinc-950">
                        {pen.model}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden sm:table-cell">
                      {[pen.nibSize, pen.nibMaterial].filter(Boolean).join(' ')}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500 text-sm/6 hidden md:table-cell">{pen.fillingMechanism}</td>
                    <td className="px-4 py-2.5 text-sm/6 hidden lg:table-cell">
                      {pen.currentInk ? (
                        <Badge color="emerald">{pen.currentInk}</Badge>
                      ) : (
                        <span className="text-zinc-400">---</span>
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
