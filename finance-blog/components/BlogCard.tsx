import Link from 'next/link'
import Image from 'next/image'
import { Eye, Clock, Tag } from 'lucide-react'
import { Post } from '@/types'
import { format } from 'date-fns'

const CATEGORY_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  'Stock Market':     { text: '#60a5fa', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)' },
  'Personal Finance': { text: '#a78bfa', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.2)' },
  'Crypto':           { text: '#fb923c', bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.2)' },
  'Investing':        { text: '#34d399', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
  'Economy':          { text: '#f87171', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)' },
  'Real Estate':      { text: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  'Taxation':         { text: '#f472b6', bg: 'rgba(236,72,153,0.08)', border: 'rgba(236,72,153,0.2)' },
  'General':          { text: '#94a3b8', bg: 'rgba(100,116,139,0.08)',border: 'rgba(100,116,139,0.2)' },
}

export default function BlogCard({ post }: { post: Post }) {
  const cat = CATEGORY_COLORS[post.category] || CATEGORY_COLORS['General']
  const readTime = Math.max(1, Math.ceil((post.content?.split(' ').length || 0) / 200))

  return (
    <article className="card group flex flex-col overflow-hidden">
      {/* Cover image */}
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden shrink-0">
        <div className="relative h-48 w-full" style={{ background: 'var(--bg-muted)' }}>
          {post.cover_image ? (
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-5xl opacity-20">📈</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Category + date */}
        <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
          <span
            className="badge"
            style={{ color: cat.text, background: cat.bg, borderColor: cat.border }}
          >
            <Tag className="h-3 w-3" />
            {post.category}
          </span>
          <span className="text-muted-t text-xs shrink-0">{format(new Date(post.created_at), 'MMM d, yyyy')}</span>
        </div>

        {/* Title */}
        <Link href={`/blog/${post.slug}`} className="block mb-2">
          <h2 className="text-primary font-bold text-base sm:text-lg leading-snug group-hover:text-accent transition-colors line-clamp-2">
            {post.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-secondary text-sm leading-relaxed mb-4 line-clamp-2 flex-1">{post.excerpt}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 mt-auto border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3 text-muted-t text-xs">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {(post.views || 0).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {readTime}m read
            </span>
          </div>
          <Link href={`/blog/${post.slug}`} className="text-accent text-xs font-semibold hover:underline">
            Read →
          </Link>
        </div>
      </div>
    </article>
  )
}
