'use client'
import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'

export default function ViewCounter({ slug, initialViews }: { slug: string; initialViews: number }) {
  const [views, setViews] = useState(initialViews)

  useEffect(() => {
    fetch(`/api/views/${slug}`, { method: 'POST' })
      .then(r => r.json())
      .then(d => { if (d.views) setViews(d.views) })
      .catch(() => {})
  }, [slug])

  return (
    <span className="flex items-center gap-1.5 text-muted-t text-sm">
      <Eye className="h-4 w-4" />
      {views.toLocaleString()} views
    </span>
  )
}
