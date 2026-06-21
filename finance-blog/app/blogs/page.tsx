import { getSupabase } from '@/lib/supabase'
import { Post } from '@/types'
import BlogCard from '@/components/BlogCard'
import { Search, BookOpen } from 'lucide-react'

export const revalidate = 30

const CATEGORIES = ['All', 'Stock Market', 'Personal Finance', 'Crypto', 'Investing', 'Economy', 'Real Estate', 'Taxation', 'General']

async function getPosts(category?: string, search?: string): Promise<{ posts: Post[]; total: number }> {
  let query = getSupabase()
    .from('posts')
    .select('id,title,slug,excerpt,cover_image,category,views,created_at,updated_at,content,tags,published', { count: 'exact' })
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(24)

  if (category && category !== 'All') query = query.eq('category', category)
  if (search) query = query.ilike('title', `%${search}%`)

  const { data, count } = await query
  return { posts: data || [], total: count || 0 }
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>
}) {
  const { category, search } = await searchParams
  const { posts, total } = await getPosts(category, search)
  const activeCategory = category || 'All'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 animate-fade-up">
      {/* Header */}
      <div className="mb-8 sm:mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-1">All Articles</h1>
        <p className="text-secondary text-sm">
          {total} article{total !== 1 ? 's' : ''}
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          {search ? ` matching "${search}"` : ''}
        </p>
      </div>

      {/* Search */}
      <form method="GET" className="mb-6 sm:mb-8">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-t pointer-events-none" />
          <input
            name="search"
            defaultValue={search}
            placeholder="Search articles..."
            className="input-themed pl-11"
            style={{ borderRadius: '0.75rem', height: '48px' }}
          />
          {category && category !== 'All' && <input type="hidden" name="category" value={category} />}
        </div>
      </form>

      {/* Category tabs — horizontal scroll on mobile */}
      <div className="flex gap-2 flex-nowrap overflow-x-auto pb-2 mb-8 sm:mb-10 scrollbar-none" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {CATEGORIES.map(cat => {
          const isActive = (cat === 'All' && (activeCategory === 'All' || !category)) || cat === activeCategory
          return (
            <a
              key={cat}
              href={`/blogs?category=${cat === 'All' ? '' : encodeURIComponent(cat)}${search ? `&search=${search}` : ''}`}
              className="whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-colors shrink-0"
              style={isActive
                ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' }
                : { background: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }
              }
            >
              {cat}
            </a>
          )
        })}
      </div>

      {/* Grid */}
      {posts.length === 0 ? (
        <div className="text-center py-20 sm:py-28" style={{ color: 'var(--text-muted)' }}>
          <BookOpen className="h-14 w-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No articles found.</p>
          <a href="/blogs" className="text-accent hover:underline mt-2 inline-block text-sm">Clear filters</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {posts.map(post => <BlogCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  )
}
