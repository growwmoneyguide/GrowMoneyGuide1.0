'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Bell, CheckCircle, BookOpen, TrendingUp, Zap, Mail } from 'lucide-react'
import NewsletterSignup from '@/components/NewsletterSignup'

function UnsubscribeHandler() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'idle'|'loading'|'done'|'error'>('idle')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const unsub = searchParams.get('unsubscribe')
    const email = searchParams.get('email')
    if (unsub === 'true' && email) {
      setStatus('loading')
      fetch(`/api/subscribe?email=${encodeURIComponent(email)}`, { method: 'DELETE' })
        .then(r => r.json())
        .then(d => { setStatus('done'); setMsg(d.message || 'Unsubscribed.') })
        .catch(() => { setStatus('error'); setMsg('Failed to unsubscribe.') })
    }
  }, [searchParams])

  if (status === 'loading') return <p className="text-center py-4 text-secondary">Processing...</p>
  if (status === 'done')    return <div className="text-center py-4 flex items-center justify-center gap-2 text-accent"><CheckCircle className="h-5 w-5" />{msg}</div>
  if (status === 'error')   return <p className="text-center py-4" style={{ color: '#f87171' }}>{msg}</p>
  return null
}

const PERKS = [
  { icon: Bell,      title: 'Instant Notifications', desc: 'Get emailed the moment a new article goes live.' },
  { icon: BookOpen,  title: 'Curated Content',       desc: 'Only high-quality, in-depth finance analysis — no fluff.' },
  { icon: TrendingUp,title: 'Market Insights',       desc: 'Stock market analysis, trends, and investment ideas.' },
  { icon: Zap,       title: 'Free Forever',           desc: 'No credit card, no hidden fees. Unsubscribe anytime.' },
]

export default function SubscriptionPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-fade-up">
      <Suspense fallback={null}><UnsubscribeHandler /></Suspense>

      {/* Header */}
      <div className="text-center mb-10 sm:mb-14">
        <div className="inline-flex items-center justify-center rounded-2xl p-4 mb-5" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
          <Mail className="h-10 w-10 text-accent" />
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary mb-4">
          Stay Ahead of the{' '}
          <span style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Market</span>
        </h1>
        <p className="text-secondary text-lg max-w-xl mx-auto">
          Join thousands of readers who get our latest finance insights delivered straight to their inbox.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Form */}
        <div className="card p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-primary mb-2">Subscribe Free</h2>
          <p className="text-secondary text-sm mb-7">No spam. Unsubscribe anytime.</p>
          <NewsletterSignup />
        </div>

        {/* Perks */}
        <div className="space-y-5 sm:space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-primary">What you get</h2>
          {PERKS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4 items-start">
              <div className="rounded-xl p-3 flex-shrink-0" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
                <Icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="text-primary font-semibold mb-0.5 text-sm sm:text-base">{title}</h3>
                <p className="text-secondary text-sm">{desc}</p>
              </div>
            </div>
          ))}

          {/* Testimonial */}
          <div className="card p-5 mt-6">
            <p className="text-secondary text-sm italic leading-relaxed">
              "GrowMoneyGuide helped me understand the stock market from scratch. The newsletter is the first thing I read every morning."
            </p>
            <p className="text-accent text-sm font-semibold mt-3">— Priya S., subscriber since 2024</p>
          </div>
        </div>
      </div>
    </div>
  )
}
