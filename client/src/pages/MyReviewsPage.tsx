import { useState } from 'react'
import { Star } from 'lucide-react'
import { mockListings, mockReviews } from '../types/mockData'
import { useUIStore } from '../store/uiStore'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import ReviewForm from '../components/ReviewForm'
import Badge from '../components/Badge'

export default function MyReviewsPage() {
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null)
  const { addToast } = useUIStore()

  const completedListings = mockListings.filter((l) =>
    l.reviewCount > 0,
  )

  const handleSubmitReview = (rating: number, comment: string) => {
    addToast('success', 'Review submitted successfully!')
    setShowReviewModal(false)
    setSelectedListingId(null)
  }

  const alreadyReviewedIds = new Set(mockReviews.map((r) => r.equipment._id))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
        <p className="mt-1 text-sm text-gray-500">
          Share your experience and read reviews from others
        </p>
      </div>

      {/* My Reviews */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900">Reviews You've Written</h2>
        <div className="mt-4 space-y-4">
          {mockReviews.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              You haven't written any reviews yet
            </p>
          ) : (
            mockReviews.map((r) => (
              <div key={r._id} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{r.equipment.title}</p>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-600">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Leave a Review */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900">Equipment to Review</h2>
        <div className="mt-4 space-y-3">
          {completedListings
            .filter((l) => !alreadyReviewedIds.has(l._id))
            .map((l) => (
              <div
                key={l._id}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={l.images[0]}
                    alt={l.title}
                    className="h-12 w-12 rounded object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{l.title}</p>
                    <p className="text-xs text-gray-500">{l.location}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedListingId(l._id)
                    setShowReviewModal(true)
                  }}
                >
                  Write Review
                </Button>
              </div>
            ))}
          {completedListings.filter((l) => !alreadyReviewedIds.has(l._id)).length ===
            0 && (
            <p className="py-6 text-center text-sm text-gray-500">
              No equipment to review right now
            </p>
          )}
        </div>
      </Card>

      {/* Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => {
          setShowReviewModal(false)
          setSelectedListingId(null)
        }}
        title="Write a Review"
        size="md"
      >
        <ReviewForm onSubmit={handleSubmitReview} />
      </Modal>
    </div>
  )
}
