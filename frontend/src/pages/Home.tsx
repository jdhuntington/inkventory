import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Heading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
import type { Stats, Fill } from '../types'

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [currentFills, setCurrentFills] = useState<Fill[]>([])

  useEffect(() => {
    api.getStats().then(setStats)
    api.listFills(true).then(setCurrentFills)
  }, [])

  return (
    <div>
      <div className="text-center mb-2">
        <Heading>Inkventory</Heading>
        <Text>A fountain pen logbook</Text>
      </div>
      <Divider className="mb-10" />

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
          <StatCard label="Pens" value={stats.totalPens} to="/pens" />
          <StatCard label="Inks" value={stats.totalInks} to="/inks" />
          <StatCard label="Papers" value={stats.totalPapers} to="/papers" />
          <StatCard label="Currently Inked" value={stats.currentlyInked} to="/inked" />
          <StatCard label="Total Fills" value={stats.totalFills} to="/fills" />
          <StatCard label="Writing Samples" value={stats.writingSamples} to="/writing-samples" />
        </div>
      )}

      {currentFills.length > 0 && (
        <div>
          <h2 className="text-base/6 font-semibold text-zinc-950 mb-4">Currently Inked</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentFills.map(fill => (
              <div key={fill.id} className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  {fill.inkColor && (
                    <div
                      className="w-8 h-8 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10"
                      style={{ backgroundColor: fill.inkColor }}
                    />
                  )}
                  <div className="min-w-0">
                    <Link to={`/pens/${fill.penId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                      {[fill.penBrand, fill.penLine, fill.penModel].filter(Boolean).join(' ')}
                    </Link>
                    <Link to={`/inks/${fill.inkId}`} className="block text-sm/6 text-zinc-500 hover:text-zinc-950">
                      {[fill.inkBrand, fill.inkLine, fill.inkName].filter(Boolean).join(' ')}
                    </Link>
                    <p className="text-xs text-zinc-400 mt-1">Filled {fill.filledAt}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, to }: { label: string; value: number; to: string }) {
  return (
    <Link
      to={to}
      className="bg-white rounded-lg shadow-sm ring-1 ring-zinc-950/5 p-6 text-center hover:shadow-md transition-all"
    >
      <div className="text-2xl font-semibold text-zinc-950">{value}</div>
      <div className="text-sm/6 text-zinc-500 mt-1">{label}</div>
    </Link>
  )
}
