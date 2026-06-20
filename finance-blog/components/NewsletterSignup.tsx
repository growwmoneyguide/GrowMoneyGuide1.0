'use client'
import { useState } from 'react'
import { Mail, CheckCircle } from 'lucide-react'

export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setStatus('success')
      setMessage(data.message)
      setEmail('')
      setName('')
    } catch (err: unknown) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center animate-fade-up">
        <CheckCircle className="h-10 w-10 text-accent" />
        <p className="text-primary font-semibold text-lg">{message}</p>
        <p className="text-secondary text-sm">Check your inbox for a welcome email.</p>
      </div>
    )
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-md">
        <input
          type="email" required placeholder="Enter your email"
          value={email} onChange={e => setEmail(e.target.value)}
          className="input-themed flex-1" style={{ borderRadius: '0.625rem', height: '44px' }}
        />
        <button type="submit" disabled={status === 'loading'} className="btn-primary shrink-0" style={{ borderRadius: '0.625rem', padding: '0 1.25rem' }}>
          {status === 'loading' ? '...' : 'Subscribe'}
        </button>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-md mx-auto">
      <div>
        <label className="block text-secondary text-sm font-medium mb-1.5">Your Name</label>
        <input type="text" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} className="input-themed" />
      </div>
      <div>
        <label className="block text-secondary text-sm font-medium mb-1.5">Email <span style={{ color: '#f87171' }}>*</span></label>
        <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="input-themed" />
      </div>
      {status === 'error' && <p className="text-sm" style={{ color: '#f87171' }}>{message}</p>}
      <button type="submit" disabled={status === 'loading'} className="btn-primary w-full justify-center">
        <Mail className="h-4 w-4" />
        {status === 'loading' ? 'Subscribing...' : 'Subscribe to Newsletter'}
      </button>
    </form>
  )
}
