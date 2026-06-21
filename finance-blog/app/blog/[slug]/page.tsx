import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import { Post } from '@/types'
import { format } from 'date-fns'
import { Calendar, Clock, Tag, ArrowLeft } from 'lucide-react'
import ViewCounter from '@/components/ViewCounter'
import NewsletterSignup from '@/components/NewsletterSignup'
import type { Metadata } from 'next'

export const revalidate = 60

const CATEGORY_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  'Stock Market':     { text: '#60a5fa', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)' },
  'Personal Finance': { text: '#a78bfa', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.2)' },
  'Crypto':           { text: '#fb923c', bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.2)' },
  'Investing':        { text: '#34d399', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
  'Economy':          { text: '#f87171', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)' },
  'Real Estate':      { text: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  'General':          { text: '#94a3b8', bg: 'rgba(100,116,139,0.08)',border: 'rgba(100,116,139,0.2)' },
}

async function getPost(slug: string): Promise<Post | null> {
  const { data } = await getSupabase().from('posts').select('*').eq('slug', slug).eq('published', true).single()
  return data
}

async function getRelated(category: string, currentSlug: string): Promise<Post[]> {
  const { data } = await getSupabase()
    .from('posts')
    .select('id,title,slug,cover_image,created_at,category,views,excerpt,content,tags,published,updated_at')
    .eq('published', true).eq('category', category).neq('slug', currentSlug).limit(3)
  return data || []
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: 'Not Found' }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt || '', images: post.cover_image ? [post.cover_image] : [] },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const related = await getRelated(post.category, post.slug)
  const readTime = Math.max(1, Math.ceil((post.content?.split(' ').length || 0) / 200))
  const cat = CATEGORY_COLORS[post.category] || CATEGORY_COLORS['General']

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-fade-up">
      {/* Back */}
      <Link href="/blogs" className="inline-flex items-center gap-2 text-secondary hover:text-accent text-sm mb-6 sm:mb-8 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Articles
      </Link>

      {/* Category */}
      <div className="flex items-center gap-3 mb-4">
        <span className="badge" style={{ color: cat.text, background: cat.bg, borderColor: cat.border }}>
          <Tag className="h-3 w-3" /> {post.category}
        </span>
      </div>

      {/* Title */}
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary leading-tight mb-4">{post.title}</h1>
      {post.excerpt && <p className="text-secondary text-base sm:text-lg mb-6 leading-relaxed">{post.excerpt}</p>}

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-muted-t text-sm mb-8 pb-8 border-b" style={{ borderColor: 'var(--border)' }}>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" /> {format(new Date(post.created_at), 'MMMM d, yyyy')}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" /> {readTime} min read
        </span>
        <ViewCounter slug={post.slug} initialViews={post.views || 0} />
      </div>

      {/* Cover image */}
      {post.cover_image && (
        <div className="relative w-full h-56 sm:h-72 lg:h-96 mb-8 sm:mb-10 rounded-2xl overflow-hidden">
          <Image src={post.cover_image} alt={post.title} fill className="object-cover" priority sizes="(max-width:768px) 100vw, 896px" />
        </div>
      )}

      {/* Content */}
      <article className="prose-finance" dangerouslySetInnerHTML={{ __html: post.content }} />

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
          <p className="text-muted-t text-sm mb-3">Tags:</p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map(tag => (
              <span key={tag} className="text-xs px-3 py-1 rounded-full border text-secondary"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border)' }}>
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Newsletter CTA */}
      <div className="mt-12 sm:mt-14 card p-6 sm:p-8 text-center" style={{ border: '1px solid var(--accent-border)' }}>
        <h3 className="text-primary text-xl sm:text-2xl font-bold mb-2">Enjoyed this article?</h3>
        <p className="text-secondary mb-6 text-sm">Get notified when we publish new insights — free forever.</p>
        <div className="flex justify-center">
          <NewsletterSignup compact />
        </div>
      </div>

      {/* Related posts */}
      {related.length > 0 && (
        <div className="mt-14 sm:mt-16">
          <h2 className="text-xl sm:text-2xl font-bold text-primary mb-5 sm:mb-6">Related Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(p => {
              const rc = CATEGORY_COLORS[p.category] || CATEGORY_COLORS['General']
              return (
                <Link key={p.id} href={`/blog/${p.slug}`}
                  className="card group p-4 block hover:border-emerald-400/30">
                  {p.cover_image && (
                    <div className="relative h-28 rounded-lg overflow-hidden mb-3">
                      <Image src={p.cover_image} alt={p.title} fill className="object-cover" sizes="300px" />
                    </div>
                  )}
                  <span className="badge text-xs mb-2 inline-flex" style={{ color: rc.text, background: rc.bg, borderColor: rc.border }}>
                    {p.category}
                  </span>
                  <p className="text-primary text-sm font-semibold group-hover:text-accent transition-colors line-clamp-2">{p.title}</p>
                  <p className="text-muted-t text-xs mt-1">{format(new Date(p.created_at), 'MMM d, yyyy')}</p>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
