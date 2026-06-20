export function BlogCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-48 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="skeleton h-5 w-24 rounded-full" />
          <div className="skeleton h-4 w-20" />
        </div>
        <div className="skeleton h-5 w-full" />
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-10" />
        </div>
      </div>
    </div>
  )
}

export function BlogGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <BlogCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function PostSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-fade-up">
      <div className="skeleton h-4 w-32" />
      <div className="skeleton h-8 w-full" />
      <div className="skeleton h-8 w-3/4" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-5/6" />
      <div className="skeleton h-64 w-full rounded-2xl" />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="skeleton h-4 w-full" style={{ width: `${70 + Math.random() * 30}%` }} />
      ))}
    </div>
  )
}
