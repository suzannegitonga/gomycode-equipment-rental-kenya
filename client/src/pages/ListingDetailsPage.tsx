import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  MapPin,
  Calendar,
  Shield,
  CheckCircle,
  DollarSign,
  MessageSquare,
} from 'lucide-react'
import { getListingById } from '../services/equipmentService'
import { getEquipmentReviews, createReview } from '../services/reviews'
import { getMyBookings } from '../services/bookings'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import type { IEquipment, IReview, IBooking } from '../types'
import ImageGallery from '../components/ImageGallery'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Card from '../components/Card'
import Modal from '../components/Modal'
import ReviewForm from '../components/ReviewForm'
import ReviewList from '../components/ReviewList'
import StarRating from '../components/StarRating'
import { CardSkeleton } from '../components/SkeletonLoader'

const conditionBadge = {
  'new': 'success' as const,
  'like-new': 'success' as const,
  'good': 'info' as const,
  'fair': 'warning' as const,
  'poor': 'danger' as const,
}

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const addToast = useUIStore((s) => s.addToast)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [equipment, setEquipment] = useState<IEquipment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [reviews, setReviews] = useState<IReview[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(true)

  const [canReview, setCanReview] = useState(false)
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    getListingById(id)
      .then((res) => setEquipment(res.data ?? null))
      .catch(() => setError('Failed to load listing'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!id) return
    setReviewsLoading(true)
    getEquipmentReviews(id)
      .then((res) => setReviews(res.data ?? []))
      .catch(() => {})
      .finally(() => setReviewsLoading(false))
  }, [id])

  useEffect(() => {
    if (!id || !user) {
      setCanReview(false)
      setReviewBookingId(null)
      return
    }
    getMyBookings()
      .then((res) => {
        const bookings = res.data ?? []
        const completed = bookings.filter(
          (b: IBooking) =>
            b.status === 'completed' &&
            (typeof b.equipment === 'string' ? b.equipment === id : b.equipment._id === id),
        )
        if (completed.length === 0) {
          setCanReview(false)
          return
        }
        const alreadyReviewed = reviews.some((r) => r.renter._id === user._id)
        if (!alreadyReviewed) {
          setCanReview(true)
          setReviewBookingId(completed[0]._id)
        } else {
          setCanReview(false)
        }
      })
      .catch(() => {})
  }, [id, user, reviews])

  const handleSubmitReview = async (rating: number, comment: string) => {
    if (!reviewBookingId) return
    setSubmitting(true)
    try {
      await createReview({ bookingId: reviewBookingId, rating, comment })
      addToast('success', 'Review submitted successfully!')
      setShowReviewModal(false)
      const res = await getEquipmentReviews(id!)
      setReviews(res.data ?? [])
      setCanReview(false)
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Failed to submit review'
      addToast('error', msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <CardSkeleton />
      </div>
    )
  }

  if (error || !equipment) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Equipment not found</h2>
        <p className="mt-2 text-gray-500">{error || "The listing you're looking for doesn't exist."}</p>
        <Link to="/listings">
          <Button variant="outline" className="mt-4">Browse Equipment</Button>
        </Link>
      </div>
    )
  }

  const calcDays = () => {
    if (!startDate || !endDate) return 0
    const s = new Date(startDate)
    const e = new Date(endDate)
    return Math.max(0, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)))
  }

  const days = calcDays()
  const total = days * equipment.dailyRate
  const hasWeekly = equipment.weeklyRate && days >= 7
  const weeklyTotal = hasWeekly
    ? Math.floor(days / 7) * equipment.weeklyRate! + (days % 7) * equipment.dailyRate
    : total
  const grandTotal = (hasWeekly ? weeklyTotal : total) + equipment.securityDeposit

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Image Gallery */}
          <ImageGallery images={equipment.images} alt={equipment.title} />

          {/* Title & Meta */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={conditionBadge[equipment.condition]} size="md">
                {equipment.condition}
              </Badge>
              <Badge variant="default" size="md">
                {equipment.category}
              </Badge>
              {equipment.isAvailable ? (
                <Badge variant="success" size="sm">
                  Available
                </Badge>
              ) : (
                <Badge variant="danger" size="sm">
                  Unavailable
                </Badge>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
              {equipment.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {equipment.location}
              </div>
              <div className="flex items-center gap-1">
                <StarRating rating={Math.round(equipment.averageRating)} readonly size="w-4 h-4" />
                <span className="font-medium text-gray-900">
                  {equipment.averageRating.toFixed(1)}
                </span>
                <span>({equipment.reviewCount} reviews)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Description</h2>
            <p className="mt-2 text-gray-600 leading-relaxed">{equipment.description}</p>
          </Card>

          {/* Specs */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Specifications</h2>
            <dl className="mt-3 divide-y divide-gray-100">
              {Object.entries(equipment.specs).map(([key, value]) => (
                <div key={key} className="flex justify-between py-2 text-sm">
                  <dt className="font-medium text-gray-500 capitalize">{key}</dt>
                  <dd className="text-gray-900">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* Owner Info */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Owner</h2>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-600">
                {equipment.owner.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-gray-900">{equipment.owner.name}</p>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Verified Owner
                </div>
              </div>
            </div>
          </Card>

          {/* Reviews Section */}
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Reviews & Ratings</h2>
              {canReview && (
                <Button size="sm" onClick={() => setShowReviewModal(true)}>
                  <MessageSquare className="mr-1 h-4 w-4" />
                  Write a Review
                </Button>
              )}
            </div>
            <div className="mt-4">
              {reviewsLoading ? (
                <p className="text-sm text-gray-400">Loading reviews...</p>
              ) : (
                <ReviewList
                  reviews={reviews}
                  averageRating={equipment.averageRating}
                  reviewCount={equipment.reviewCount}
                />
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar - Booking Widget */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <Card>
              <div className="mb-4">
                <div className="text-3xl font-bold text-indigo-600">
                  ${equipment.dailyRate}
                  <span className="text-base font-normal text-gray-500"> /day</span>
                </div>
                {equipment.weeklyRate && (
                  <p className="mt-1 text-sm text-gray-500">
                    ${equipment.weeklyRate}/week — Save ${equipment.dailyRate * 7 - equipment.weeklyRate}/week
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {days > 0 && (
                  <div className="space-y-2 border-t pt-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        ${equipment.dailyRate} x {days} {days === 1 ? 'day' : 'days'}
                      </span>
                      <span className="text-gray-900">${total}</span>
                    </div>
                    {hasWeekly && (
                      <div className="flex justify-between text-green-600">
                        <span>Weekly discount</span>
                        <span>-${total - weeklyTotal}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Security deposit</span>
                      <span className="text-gray-900">${equipment.securityDeposit}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 text-base font-bold">
                      <span>Total</span>
                      <span>${grandTotal}</span>
                    </div>
                    <p className="text-xs text-gray-400">
                      Deposit is refundable upon return.
                    </p>
                  </div>
                )}
              </div>

              <Button
                fullWidth
                className="mt-4"
                disabled={!equipment.isAvailable || days <= 0}
                onClick={() => {
                  if (equipment.isAvailable && days > 0) {
                    navigate(`/checkout/${equipment._id}?startDate=${startDate}&endDate=${endDate}`)
                  }
                }}
              >
                {!equipment.isAvailable
                  ? 'Unavailable'
                  : days <= 0
                  ? 'Select dates'
                  : 'Book Now'}
              </Button>
            </Card>

            {/* Highlights */}
            <Card className="space-y-3">
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-5 w-5 text-indigo-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Secure Payments</p>
                  <p className="text-xs text-gray-500">
                    Pay securely through our platform
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 text-indigo-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Free Cancellation</p>
                  <p className="text-xs text-gray-500">
                    Cancel up to 24 hours before
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <DollarSign className="mt-0.5 h-5 w-5 text-indigo-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Deposit Protected</p>
                  <p className="text-xs text-gray-500">
                    Your deposit is fully insured
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title="Write a Review"
      >
        <ReviewForm onSubmit={handleSubmitReview} loading={submitting} />
      </Modal>
    </div>
  )
}
