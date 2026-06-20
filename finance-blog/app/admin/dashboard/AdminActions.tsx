'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Send, LogOut } from 'lucide-react'

interface Props {
  action: 'delete' | 'send-newsletter' | 'logout'
  postId?: string
  postTitle?: string
}

export default function AdminActions({ action, postId, postTitle }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Delete "${postTitle || 'this post'}"? This cannot be undone.`)) return
    setLoading(true)
    await fetch(`/api/posts/${postId}`, { method: 'DELETE' })
    router.refresh()
    setLoading(false)
  }

  const handleNewsletter = async () => {
    if (!confirm(`Send newsletter for "${postTitle}" to all subscribers?`)) return
    setLoading(true)
    const res = await fetch('/api/send-newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    })
    const data = await res.json()
    alert(data.message || data.error)
    setLoading(false)
  }

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/admin')
    router.refresh()
  }

  const btnBase = "p-2 rounded-lg transition-colors disabled:opacity-40 flex items-center justify-center"

  if (action === 'logout') {
    return (
      <button onClick={handleLogout}
        className="flex items-center gap-1.5 text-secondary hover:text-primary text-sm transition-colors px-2 py-1.5 rounded-lg hover:bg-themed-muted">
        <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
      </button>
    )
  }

  if (action === 'send-newsletter') {
    return (
      <button onClick={handleNewsletter} disabled={loading} title="Send newsletter to all subscribers"
        className={`${btnBase} text-muted-t hover:text-blue-400`}
        style={{ background: loading ? 'rgba(59,130,246,0.05)' : 'transparent' }}>
        <Send className="h-4 w-4" />
      </button>
    )
  }

  return (
    <button onClick={handleDelete} disabled={loading} title="Delete post"
      className={`${btnBase} text-muted-t hover:text-red-400`}>
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
