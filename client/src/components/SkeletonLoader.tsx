interface SkeletonLoaderProps {
  className?: string
  count?: number
}

export default function SkeletonLoader({
  className = '',
  count = 1,
}: SkeletonLoaderProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`
            animate-pulse rounded-md bg-gray-200
            ${className}
          `.trim()}
        />
      ))}
    </>
  )
}

export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded bg-gray-200"
          style={{ width: `${100 - i * 15}%` }}
        />
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <SkeletonLoader className="mb-4 h-48 w-full" />
      <SkeletonLoader className="mb-2 h-5 w-3/4" />
      <SkeletonLoader className="mb-2 h-4 w-1/2" />
      <SkeletonLoader className="h-4 w-1/4" />
    </div>
  )
}
