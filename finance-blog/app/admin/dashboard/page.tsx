import { redirect } from 'next/navigation'
import Link from 'next/link'
import { isAdminAuthenticated } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { Post } from '@/types'
import { format } from 'date-fns'
import { PlusCircle, Eye, Users, BookOpen, Edit, TrendingUp, CheckCircle, Clock } from 'lucide-react'
import AdminActions from './AdminActions'

async function getStats() {
  const [{ count: totalPosts }, { count: published }, { count: subscribers }, posts] = await Promise.all([
    getSupabaseAdmin().from('posts').select('*', { count: 'exact', head: true }),
    getSupabaseAdmin().from('posts').select('*', { count: 'exact', head: true }).eq('published', true),
    getSupabaseAdmin().from('subscribers').select('*', { count: 'exact', head: true }).eq('active', true),
    getSupabaseAdmin().from('posts').select('id,title,slug,category,published,views,created_at').order('created_at', { ascending: false }).limit(50),
  ])
  const totalViews = (posts.data || []).reduce((s: number, p: { views?: number }) => s + (p.views || 0), 0)
  return { totalPosts: totalPosts || 0, published: published || 0, subscribers: subscribers || 0, totalViews, posts: (posts.data || []) as unknown as Post[] }
}

const STATS_CFG = [
  { key: 'totalPosts',  label: 'Total Posts',   icon: BookOpen,     color: '#60a5fa', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.2)'  },
  { key: 'published',   label: 'Published',      icon: CheckCircle,  color: '#34d399', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
  { key: 'drafts',      label: 'Drafts',         icon: Clock,        color: '#fb923c', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.2)' },
  { key: 'subscribers', label: 'Subscribers',    icon: Users,        color: '#a78bfa', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' },
  { key: 'totalViews',  label: 'Total Views',    icon: Eye,          color: '#22d3ee', bg: 'rgba(6,182,212,0.1)',  border: 'rgba(6,182,212,0.2)'  },
]

export default async function DashboardPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin')
  const { totalPosts, published, subscribers, totalViews, posts } = await getStats()

  const statValues: Record<string, string | number> = {
    totalPosts, published, drafts: totalPosts - published, subscribers, totalViews: totalViews.toLocaleString()
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Top bar */}
      <div className="sticky top-0 z-40 border-b" style={{ background: 'var(--bg-nav)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 font-extrabold text-primary">
            <span className="bg-emerald-500 rounded-lg p-1.5"><TrendingUp className="h-4 w-4 text-white" /></span>
            <span className="hidden sm:inline">Admin Dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" target="_blank" className="text-secondary hover:text-primary text-sm transition-colors hidden sm:inline">View Site ↗</Link>
            <Link href="/admin/subscribers" className="btn-outline text-sm" style={{ padding: '0.5rem 0.875rem', borderRadius: '0.5rem', minHeight: '36px' }}>
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Subscribers</span>
            </Link>
            <Link href="/admin/new-post" className="btn-primary text-sm" style={{ padding: '0.5rem 0.875rem', borderRadius: '0.5rem', minHeight: '36px' }}>
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">New Post</span>
              <span className="sm:hidden">New</span>
            </Link>
            <AdminActions action="logout" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-10">
          {STATS_CFG.map(({ key, label, icon: Icon, color, bg, border }) => (
            <div key={key} className="card p-4 sm:p-5" style={{ borderColor: border }}>
              <div className="inline-flex items-center justify-center rounded-xl p-2.5 mb-3" style={{ background: bg, border: `1px solid ${border}` }}>
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <p className="text-muted-t text-xs mb-1">{label}</p>
              <p className="text-2xl font-extrabold" style={{ color }}>{statValues[key]}</p>
            </div>
          ))}
        </div>

        {/* Posts table */}
        <div className="card overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
            <h2 className="text-primary font-bold text-lg">All Posts</h2>
            <Link href="/admin/new-post" className="text-accent hover:underline text-sm font-medium">+ New Post</Link>
          </div>

          {posts.length === 0 ? (
            <div className="py-16 text-center text-muted-t">
              <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No posts yet. <Link href="/admin/new-post" className="text-accent hover:underline">Create your first post</Link>.</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                      {['Title', 'Category', 'Status', 'Views', 'Date', 'Actions'].map(h => (
                        <th key={h} className="text-left text-muted-t font-medium px-4 sm:px-6 py-3 first:pl-6">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map(post => (
                      <tr key={post.id} className="border-b transition-colors hover:bg-themed-muted" style={{ borderColor: 'var(--border)' }}>
                        <td className="px-6 py-4 max-w-xs">
                          <p className="text-primary font-medium line-clamp-1">{post.title}</p>
                          <p className="text-muted-t text-xs mt-0.5">/blog/{post.slug}</p>
                        </td>
                        <td className="px-4 py-4 text-secondary text-sm">{post.category}</td>
                        <td className="px-4 py-4">
                          <span className="badge" style={post.published
                            ? { color: '#34d399', background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.2)' }
                            : { color: '#fb923c', background: 'rgba(249,115,22,0.1)', borderColor: 'rgba(249,115,22,0.2)' }
                          }>
                            {post.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="flex items-center gap-1 text-muted-t text-sm">
                            <Eye className="h-3.5 w-3.5" />{(post.views || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-secondary text-sm">{format(new Date(post.created_at), 'MMM d, yyyy')}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <Link href={`/admin/edit/${post.id}`}
                              className="icon-btn p-2 rounded-lg text-muted-t hover:text-accent">
                              <Edit className="h-4 w-4" />
                            </Link>
                            {post.published && <AdminActions action="send-newsletter" postId={post.id} postTitle={post.title} />}
                            <AdminActions action="delete" postId={post.id} postTitle={post.title} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="sm:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
                {posts.map(post => (
                  <div key={post.id} className="px-4 py-4 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-primary font-semibold text-sm line-clamp-1">{post.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="badge text-xs" style={post.published
                          ? { color: '#34d399', background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.2)' }
                          : { color: '#fb923c', background: 'rgba(249,115,22,0.1)', borderColor: 'rgba(249,115,22,0.2)' }
                        }>{post.published ? 'Published' : 'Draft'}</span>
                        <span className="text-muted-t text-xs flex items-center gap-1">
                          <Eye className="h-3 w-3" />{(post.views || 0).toLocaleString()}
                        </span>
                        <span className="text-muted-t text-xs">{format(new Date(post.created_at), 'MMM d')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link href={`/admin/edit/${post.id}`} className="p-2 text-muted-t hover:text-accent rounded-lg transition-colors">
                        <Edit className="h-4 w-4" />
                      </Link>
                      {post.published && <AdminActions action="send-newsletter" postId={post.id} postTitle={post.title} />}
                      <AdminActions action="delete" postId={post.id} postTitle={post.title} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
