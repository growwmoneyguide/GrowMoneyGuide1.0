import Link from 'next/link'
import { TrendingUp } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 animate-fade-up">
      <div className="rounded-2xl p-6 mb-6" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
        <TrendingUp className="h-12 w-12 text-accent mx-auto" />
      </div>
      <h1 className="text-7xl font-extrabold text-primary mb-3">404</h1>
      <p className="text-secondary text-lg mb-8">Oops! This page doesn't exist.</p>
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none sm:w-auto">
        <Link href="/" className="btn-primary justify-center">Go Home</Link>
        <Link href="/blogs" className="btn-outline justify-center">Browse Articles</Link>
      </div>
    </div>
  )
}
