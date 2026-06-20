'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { TrendingUp, Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/blogs', label: 'Blog' },
  { href: '/subscription', label: 'Subscribe' },
  { href: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav className="navbar sticky top-0 z-50 border-b border-themed" style={{ borderBottomColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-extrabold text-primary text-xl shrink-0">
            <span className="bg-emerald-500 rounded-lg p-1.5 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-white" />
            </span>
            <span>Finance<span className="text-accent">Insight</span></span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm font-medium transition-colors nav-link ${
                  pathname === l.href ? 'text-accent' : 'text-secondary hover:text-primary'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/subscription"
              className="hidden sm:inline-flex btn-primary text-sm px-4 py-2 rounded-lg"
              style={{ minHeight: '36px', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}
            >
              Get Updates
            </Link>
            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden theme-toggle"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div
          className="md:hidden border-t animate-fade-up"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`nav-link text-sm font-medium py-3 border-b ${
                  pathname === l.href ? 'text-accent' : 'text-secondary'
                }`}
                style={{ borderColor: 'var(--border)' }}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/subscription"
              onClick={() => setOpen(false)}
              className="btn-primary mt-4 mb-2 justify-center text-sm"
              style={{ borderRadius: '0.75rem' }}
            >
              Get Updates
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
