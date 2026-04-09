import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { Heading } from '../catalyst/heading'
import { Divider } from '../catalyst/divider'
import { Badge } from '../catalyst/badge'
import { Button } from '../catalyst/button'
import type { Fill } from '../types'

export default function FillHistory() {
  const { isAuthenticated } = useAuth()
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    api.listFills().then(setFills)
  }, [])

  return (
    <div>
      <div className="flex items-end justify-between">
        <Heading>Fill History</Heading>
        {isAuthenticated && (
          <Button href="/fills/new">Fill a Pen</Button>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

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
                  {isAuthenticated && <th className="px-4 py-2.5 font-medium"><span className="sr-only">Edit</span></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-950/5">
                {fills.map(fill => (
                  <tr key={fill.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <Link to={`/pens/${fill.penId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {[fill.penBrand, fill.penLine, fill.penModel].filter(Boolean).join(' ')}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {fill.inkColor && (
                          <div className="w-4 h-4 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: fill.inkColor }} />
                        )}
                        <Link to={`/inks/${fill.inkId}`} className="text-sm/6 text-zinc-600 hover:text-zinc-950">
                          {[fill.inkBrand, fill.inkLine, fill.inkName].filter(Boolean).join(' ')}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-sm/6 text-zinc-500">{fill.filledAt}</td>
                    <td className="px-4 py-2.5 text-sm/6">
                      {fill.cleanedAt ? (
                        <span className="text-zinc-500">{fill.cleanedAt}</span>
                      ) : (
                        <Badge color="emerald">Active</Badge>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-sm/6 text-zinc-400 hidden sm:table-cell max-w-xs truncate">{fill.notes}</td>
                    {isAuthenticated && (
                      <td className="px-4 py-2.5 text-sm/6">
                        <Link to={`/fills/${fill.id}/edit`} className="text-zinc-400 hover:text-zinc-700">Edit</Link>
                      </td>
                    )}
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
