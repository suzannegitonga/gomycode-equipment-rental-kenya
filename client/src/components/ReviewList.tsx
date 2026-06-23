import { Star, User } from 'lucide-react'
import type { IReview } from '../types'

interface ReviewListProps {
  reviews: IReview[]
  averageRating: number
  reviewCount: number
}

export default function ReviewList({ reviews, averageRating, reviewCount }: ReviewListProps) {
  const distribution = [0, 0, 0, 0, 0]
  reviews.forEach((r) => {
    const idx = Math.round(r.rating) - 1
    if (idx >= 0 && idx < 5) distribution[idx]++
  })

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex items-start gap-8">
        <div className="text-center">
          <p className="text-5xl font-bold text-gray-900">{averageRating.toFixed(1)}</p>
          <div className="mt-1 flex items-center justify-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${s <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <p className="mt-1 text-sm text-gray-500">{reviewCount} reviews</p>
        </div>

        <div className="flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star - 1]
            const pct = reviewCount > 0 ? (count / reviewCount) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="w-8 text-right text-gray-600">{star}</span>
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-yellow-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-6 text-xs text-gray-400">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review Cards */}
      <div className="divide-y divide-gray-100">
        {reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No reviews yet. Be the first to review!
          </p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                  {review.renter.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900">
                      {review.renter.name}
                    </p>
                    <span className="text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                  {review.comment && (
                    <p className="mt-1.5 text-sm text-gray-600">{review.comment}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
