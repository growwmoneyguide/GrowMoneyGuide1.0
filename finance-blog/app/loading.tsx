import { BlogGridSkeleton } from '@/components/Skeletons'

export default function HomeLoading() {
  return (
    <div className="animate-fade-up">
      {/* Hero skeleton */}
      <div className="py-24 px-4 text-center max-w-3xl mx-auto space-y-4">
        <div className="skeleton h-6 w-40 mx-auto rounded-full" />
        <div className="skeleton h-12 w-full mx-auto" />
        <div className="skeleton h-12 w-3/4 mx-auto" />
        <div className="skeleton h-5 w-2/3 mx-auto" />
        <div className="flex gap-4 justify-center mt-6">
          <div className="skeleton h-12 w-36 rounded-xl" />
          <div className="skeleton h-12 w-36 rounded-xl" />
        </div>
      </div>
      {/* Grid skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <BlogGridSkeleton count={6} />
      </div>
    </div>
  )
}
