import { redirect } from 'next/navigation'
import Link from 'next/link'
import { isAdminAuthenticated } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { format } from 'date-fns'
import { ArrowLeft, Users, Download, Mail, TrendingUp } from 'lucide-react'
import type { Subscriber } from '@/types'

export default async function SubscribersPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin')

  const { data: subscribers } = await getSupabaseAdmin()
    .from('subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false })

  const list = (subscribers || []) as Subscriber[]
  const activeCount = list.filter(s => s.active).length

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Top bar */}
      <div className="sticky top-0 z-40 border-b" style={{ background: 'var(--bg-nav)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 flex-wrap">
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-secondary hover:text-primary text-sm transition-colors">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-2 font-extrabold text-primary">
            <span className="bg-emerald-500 rounded-lg p-1.5"><TrendingUp className="h-4 w-4 text-white" /></span>
            Subscribers
          </div>
          <a
            href="/api/subscribers?format=csv"
            download
            className="btn-primary text-sm"
            style={{ padding: '0.5rem 0.875rem', borderRadius: '0.5rem', minHeight: '36px' }}
          >
            <Download className="h-4 w-4" /> Export CSV
          </a>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-8">
          <div className="card p-4 sm:p-5">
            <div className="inline-flex items-center justify-center rounded-xl p-2.5 mb-3"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
              <Users className="h-5 w-5" style={{ color: '#a78bfa' }} />
            </div>
            <p className="text-muted-t text-xs mb-1">Total Subscribers</p>
            <p className="text-2xl font-extrabold" style={{ color: '#a78bfa' }}>{list.length}</p>
          </div>
          <div className="card p-4 sm:p-5">
            <div className="inline-flex items-center justify-center rounded-xl p-2.5 mb-3"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <Mail className="h-5 w-5" style={{ color: '#34d399' }} />
            </div>
            <p className="text-muted-t text-xs mb-1">Active</p>
            <p className="text-2xl font-extrabold" style={{ color: '#34d399' }}>{activeCount}</p>
          </div>
          <div className="card p-4 sm:p-5">
            <div className="inline-flex items-center justify-center rounded-xl p-2.5 mb-3"
              style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.2)' }}>
              <Mail className="h-5 w-5" style={{ color: '#fb923c' }} />
            </div>
            <p className="text-muted-t text-xs mb-1">Unsubscribed</p>
            <p className="text-2xl font-extrabold" style={{ color: '#fb923c' }}>{list.length - activeCount}</p>
          </div>
        </div>

        {/* List */}
        <div className="card overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="text-primary font-bold text-lg">All Subscribers</h2>
          </div>

          {list.length === 0 ? (
            <div className="py-16 text-center text-muted-t">
              <Mail className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No subscribers yet. Once someone signs up on your /subscription page, they&apos;ll show up here.</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                      {['Email', 'Name', 'Status', 'Subscribed On'].map(h => (
                        <th key={h} className="text-left text-muted-t font-medium px-6 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.map(s => (
                      <tr key={s.id} className="border-b" style={{ borderColor: 'var(--border)' }}>
                        <td className="px-6 py-4 text-primary font-medium">{s.email}</td>
                        <td className="px-6 py-4 text-secondary">{s.name || '—'}</td>
                        <td className="px-6 py-4">
                          <span className="badge" style={s.active
                            ? { color: '#34d399', background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.2)' }
                            : { color: '#94a3b8', background: 'rgba(100,116,139,0.1)', borderColor: 'rgba(100,116,139,0.2)' }}>
                            {s.active ? 'Active' : 'Unsubscribed'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-secondary">{format(new Date(s.subscribed_at), 'MMM d, yyyy')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <div className="sm:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
                {list.map(s => (
                  <div key={s.id} className="px-4 py-4">
                    <p className="text-primary font-medium text-sm">{s.email}</p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="badge text-xs" style={s.active
                        ? { color: '#34d399', background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.2)' }
                        : { color: '#94a3b8', background: 'rgba(100,116,139,0.1)', borderColor: 'rgba(100,116,139,0.2)' }}>
                        {s.active ? 'Active' : 'Unsubscribed'}
                      </span>
                      <span className="text-muted-t text-xs">{format(new Date(s.subscribed_at), 'MMM d, yyyy')}</span>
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
