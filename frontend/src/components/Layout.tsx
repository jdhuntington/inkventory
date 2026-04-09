import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import QuickCapture from './QuickCapture'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/inked', label: 'Currently Inked' },
  { to: '/pens', label: 'Pens' },
  { to: '/inks', label: 'Inks' },
  { to: '/papers', label: 'Papers' },
  { to: '/writing-samples', label: 'Samples' },
  { to: '/fills', label: 'Fills' },
]

export default function Layout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <nav className="bg-stone-800 text-stone-100 shadow-lg">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-xl font-bold tracking-tight hover:text-amber-300 transition-colors">
              Inkventory
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'bg-stone-700 text-amber-300'
                      : 'hover:bg-stone-700 hover:text-stone-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="ml-4 pl-4 border-l border-stone-600">
                {isAuthenticated ? (
                  <button onClick={logout} className="text-sm text-stone-400 hover:text-stone-200 transition-colors">
                    Logout
                  </button>
                ) : (
                  <Link to="/login" className="text-sm text-stone-400 hover:text-stone-200 transition-colors">
                    Login
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded hover:bg-stone-700"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile nav */}
          {menuOpen && (
            <div className="md:hidden pb-4 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2 rounded text-sm font-medium ${
                    location.pathname === link.to
                      ? 'bg-stone-700 text-amber-300'
                      : 'hover:bg-stone-700'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <button onClick={() => { logout(); setMenuOpen(false) }} className="block w-full text-left px-3 py-2 text-sm text-stone-400 hover:text-stone-200">
                  Logout
                </button>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-stone-400 hover:text-stone-200">
                  Login
                </Link>
              )}
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="text-center text-stone-400 text-sm py-8 border-t border-stone-200">
        Inkventory &mdash; a fountain pen logbook
      </footer>

      <QuickCapture />
    </div>
  )
}
