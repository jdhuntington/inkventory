import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { Heading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
import { Badge } from '../catalyst/badge'
import { Button } from '../catalyst/button'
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
      <div className="flex items-end justify-between">
        <div>
          <Heading>Currently Inked</Heading>
          <Text>{fills.length} pen{fills.length !== 1 ? 's' : ''} loaded up</Text>
        </div>
        {isAuthenticated && (
          <Button href="/fills/new">Fill a Pen</Button>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

      {fills.length === 0 ? (
        <div className="text-center py-16">
          <Text>No pens currently inked</Text>
          {isAuthenticated && (
            <Link to="/fills/new" className="inline-block mt-4 text-sm/6 font-semibold text-zinc-950 hover:text-zinc-700">
              Fill one up
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fills.map(fill => (
            <div key={fill.id} className="bg-white rounded-xl shadow-sm ring-1 ring-zinc-950/5 overflow-hidden hover:shadow-md transition-shadow">
              {/* Color bar */}
              <div className="h-2" style={{ backgroundColor: fill.inkColor || '#a1a1aa' }} />
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {fill.inkColor && (
                    <div
                      className="w-12 h-12 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10 shadow-sm"
                      style={{ backgroundColor: fill.inkColor }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link to={`/pens/${fill.penId}`} className="block text-sm/6 font-semibold text-zinc-950 hover:text-zinc-700 transition-colors">
                      {[fill.penBrand, fill.penLine, fill.penModel].filter(Boolean).join(' ')}
                    </Link>
                    <Link to={`/inks/${fill.inkId}`} className="block text-sm/6 text-zinc-500 hover:text-zinc-950 transition-colors">
                      {[fill.inkBrand, fill.inkLine, fill.inkName].filter(Boolean).join(' ')}
                    </Link>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge color="emerald">Active</Badge>
                      <span className="text-xs text-zinc-400">since {fill.filledAt}</span>
                    </div>
                  </div>
                </div>

                {fill.notes && (
                  <p className="mt-3 text-sm/6 text-zinc-500 border-t border-zinc-950/5 pt-3">{fill.notes}</p>
                )}

                {isAuthenticated && (
                  <div className="mt-3 pt-3 border-t border-zinc-950/5 flex justify-end gap-2">
                    <Button plain href={`/fills/${fill.id}/edit`}>Edit</Button>
                    <Button outline onClick={() => handleClean(fill.id)}>Clean</Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
