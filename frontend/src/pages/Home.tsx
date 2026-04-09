import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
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
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-stone-800 mb-2">Inkventory</h1>
        <p className="text-stone-500 text-lg">A fountain pen logbook</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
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
          <h2 className="text-2xl font-semibold text-stone-700 mb-4">Currently Inked</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentFills.map(fill => (
              <div key={fill.id} className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  {fill.inkColor && (
                    <div
                      className="w-8 h-8 rounded-full shrink-0 border border-stone-300"
                      style={{ backgroundColor: fill.inkColor }}
                    />
                  )}
                  <div className="min-w-0">
                    <Link to={`/pens/${fill.penId}`} className="font-medium text-stone-800 hover:text-amber-700">
                      {fill.penBrand} {fill.penModel}
                    </Link>
                    <Link to={`/inks/${fill.inkId}`} className="block text-sm text-stone-500 hover:text-amber-700">
                      {fill.inkBrand} {fill.inkName}
                    </Link>
                    <p className="text-xs text-stone-400 mt-1">Filled {fill.filledAt}</p>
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
      className="bg-white rounded-lg shadow-sm border border-stone-200 p-6 text-center hover:shadow-md hover:border-amber-300 transition-all"
    >
      <div className="text-3xl font-bold text-stone-800">{value}</div>
      <div className="text-sm text-stone-500 mt-1">{label}</div>
    </Link>
  )
}
