import Link from 'next/link'
import { TrendingUp } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-20 border-t" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 font-extrabold text-primary text-xl mb-3">
              <span className="bg-emerald-500 rounded-lg p-1.5">
                <TrendingUp className="h-5 w-5 text-white" />
              </span>
              Grow<span className="text-accent">MoneyGuide</span>
            </Link>
            <p className="text-secondary text-sm leading-relaxed max-w-xs mt-2">
              In-depth analysis on stock markets, personal finance, crypto, and the economy — helping you make smarter money decisions.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-primary font-semibold text-sm mb-4 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/blogs', label: 'All Articles' },
                { href: '/blogs?category=Stock+Market', label: 'Stock Market' },
                { href: '/blogs?category=Personal+Finance', label: 'Personal Finance' },
                { href: '/blogs?category=Crypto', label: 'Crypto' },
                { href: '/blogs?category=Investing', label: 'Investing' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-secondary hover:text-accent text-sm transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-primary font-semibold text-sm mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/', label: 'Home' },
                { href: '/subscription', label: 'Newsletter' },
                { href: '/contact', label: 'Contact Us' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-secondary hover:text-accent text-sm transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
          <p className="text-muted-t text-xs">© {new Date().getFullYear()} GrowMoneyGuide. All rights reserved.</p>
          <p className="text-muted-t text-xs">Not financial advice. For educational purposes only.</p>
        </div>
      </div>
    </footer>
  )
}
