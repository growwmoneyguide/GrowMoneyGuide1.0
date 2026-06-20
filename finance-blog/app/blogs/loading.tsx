import { BlogGridSkeleton } from '@/components/Skeletons'

export default function BlogsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <div className="skeleton h-9 w-48 mb-2" />
        <div className="skeleton h-4 w-32" />
      </div>
      <div className="skeleton h-11 w-full max-w-xl mb-8 rounded-xl" />
      <div className="flex gap-2 flex-wrap mb-10">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton h-8 w-24 rounded-full" />
        ))}
      </div>
      <BlogGridSkeleton count={6} />
    </div>
  )
}
