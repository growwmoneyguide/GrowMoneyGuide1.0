import Link from 'next/link'
import { ArrowRight, TrendingUp, BookOpen, Bell, Shield, BarChart2, Coins, Home, Landmark } from 'lucide-react'
import { getSupabase } from '@/lib/supabase'
import { Post } from '@/types'
import BlogCard from '@/components/BlogCard'
import NewsletterSignup from '@/components/NewsletterSignup'

// Revalidate every 60 seconds — no more full blocking SSR on every request
export const revalidate = 60

async function getFeaturedPosts(): Promise<Post[]> {
  const { data } = await getSupabase()
    .from('posts')
    .select('id,title,slug,excerpt,cover_image,category,views,created_at,updated_at,content,tags,published')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(6)
  return data || []
}

const CATEGORIES = [
  { name: 'Stock Market', icon: BarChart2, color: '#60a5fa', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)' },
  { name: 'Personal Finance', icon: Landmark, color: '#a78bfa', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.2)' },
  { name: 'Crypto', icon: Coins, color: '#fb923c', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)' },
  { name: 'Investing', icon: TrendingUp, color: '#34d399', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
  { name: 'Real Estate', icon: Home, color: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  { name: 'Economy', icon: BookOpen, color: '#f87171', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
]

export default async function HomePage() {
  const posts = await getFeaturedPosts()

  return (
    <div className="animate-fade-up">
      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-16 sm:pt-24 pb-24 sm:pb-32 px-4">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16,185,129,0.12), transparent)'
        }} />
        <div className="max-w-3xl mx-auto text-center relative">
          <span
            className="inline-flex items-center gap-2 text-sm font-semibold rounded-full px-4 py-1.5 mb-6 border"
            style={{ color: 'var(--accent)', background: 'var(--accent-subtle)', borderColor: 'var(--accent-border)' }}
          >
            <TrendingUp className="h-4 w-4" /> Finance Intelligence
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary leading-tight mb-5 tracking-tight">
            Master Your Money with{' '}
            <span style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Expert Insights
            </span>
          </h1>
          <p className="text-secondary text-lg sm:text-xl max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            Deep dives into stock markets, personal finance, crypto, and the economy — written for investors at every level.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-xs sm:max-w-none mx-auto">
            <Link href="/blogs" className="btn-primary justify-center text-base">
              Explore Articles <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/subscription" className="btn-outline justify-center text-base">
              Subscribe Free
            </Link>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 mb-16 sm:mb-20">
        <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
          {CATEGORIES.map(({ name, icon: Icon, color, bg, border }) => (
            <Link
              key={name}
              href={`/blogs?category=${encodeURIComponent(name)}`}
              className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border transition-transform active:scale-95 hover:scale-105 text-center"
              style={{ background: bg, borderColor: border }}
            >
              <Icon className="h-6 w-6 sm:h-7 sm:w-7" style={{ color }} />
              <span className="text-xs font-semibold leading-tight" style={{ color }}>{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── LATEST POSTS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <div className="flex items-end justify-between mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary">Latest Articles</h2>
            <p className="text-secondary text-sm mt-1">Fresh insights from our analysts</p>
          </div>
          <Link href="/blogs" className="text-accent font-semibold text-sm flex items-center gap-1 hover:underline shrink-0">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16 sm:py-24" style={{ color: 'var(--text-muted)' }}>
            <BookOpen className="h-14 w-14 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No articles published yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {posts.map(post => <BlogCard key={post.id} post={post} />)}
          </div>
        )}
      </section>

      {/* ── WHY US ── */}
      <section className="py-16 sm:py-20 mb-16 sm:mb-20 border-y" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary text-center mb-10 sm:mb-12">Why GrowMoneyGuide?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              { icon: BookOpen, title: 'In-depth Research', desc: 'Every article is thoroughly researched with data-driven analysis you can trust.' },
              { icon: TrendingUp, title: 'Market-Focused', desc: 'Real-time takes on market movements, earnings, and economic trends.' },
              { icon: Shield, title: 'No Hype', desc: 'Honest, unbiased content — no sponsored picks or hidden agendas.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card flex flex-col items-center text-center gap-4 p-6">
                <div className="rounded-xl p-4" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
                  <Icon className="h-7 w-7 text-accent" />
                </div>
                <h3 className="text-primary font-bold text-lg">{title}</h3>
                <p className="text-secondary text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER CTA ── */}
      <section className="max-w-2xl mx-auto px-4 mb-16 sm:mb-20 text-center">
        <div className="card p-8 sm:p-10" style={{ border: '1px solid var(--accent-border)' }}>
          <Bell className="h-11 w-11 text-accent mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary mb-3">Never Miss an Article</h2>
          <p className="text-secondary mb-8">Get notified by email every time we publish a new insight. Free forever.</p>
          <NewsletterSignup />
        </div>
      </section>
    </div>
  )
}
