import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, CalendarX2, MessageSquare, XCircle } from 'lucide-react'
import { getMyBookings, cancelBooking } from '../services/bookings'
import { createReview } from '../services/reviews'
import { useUIStore } from '../store/uiStore'
import type { IBooking } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Modal from '../components/Modal'
import ReviewForm from '../components/ReviewForm'
import { CardSkeleton } from '../components/SkeletonLoader'

const statusBadge: Record<string, 'warning' | 'info' | 'success' | 'danger'> = {
  pending: 'warning',
  confirmed: 'info',
  active: 'info',
  completed: 'success',
  cancelled: 'danger',
}

export default function MyBookingsPage() {
  const addToast = useUIStore((s) => s.addToast)
  const [bookings, setBookings] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchBookings = () => {
    console.log('=== MY BOOKINGS PAGE ===')
    setLoading(true)
    setError('')
    getMyBookings()
      .then((res) => {
        console.log('My bookings response:', res)
        setBookings(res.data ?? [])
      })
      .catch((err) => {
        console.error('Failed to load bookings:', err)
        setError('Failed to load your bookings')
      })
      .finally(() => setLoading(false))
  }

  useEffect(fetchBookings, [])

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      await cancelBooking(id)
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'cancelled' as const } : b)),
      )
      addToast('success', 'Booking cancelled')
    } catch (err) {
      console.error('Failed to cancel booking:', err)
      addToast('error', 'Failed to cancel booking')
    }
  }

  const handleSubmitReview = async (rating: number, comment: string) => {
    if (!reviewBookingId) return
    setSubmitting(true)
    try {
      await createReview({ bookingId: reviewBookingId, rating, comment })
      addToast('success', 'Review submitted!')
      setShowReviewModal(false)
      setReviewBookingId(null)
      fetchBookings()
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Failed to submit review'
      addToast('error', msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-gray-900">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    )
  }

  const grouped = {
    active: bookings.filter((b) => ['pending', 'confirmed', 'active'].includes(b.status)),
    completed: bookings.filter((b) => b.status === 'completed'),
    cancelled: bookings.filter((b) => b.status === 'cancelled'),
  }

  const handleOpenReview = (bookingId: string) => {
    setReviewBookingId(bookingId)
    setShowReviewModal(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="mt-1 text-sm text-gray-500">View and manage your equipment bookings</p>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center py-12">
            <CalendarX2 className="mb-3 h-12 w-12 text-gray-300" />
            <p className="text-lg font-medium text-gray-900">No bookings yet</p>
            <p className="mt-1 text-sm text-gray-500">Browse equipment and book your first rental</p>
            <Link to="/listings">
              <Button className="mt-4">Browse Equipment</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {/* Active Bookings */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Active Bookings</h2>
            <div className="mt-4 space-y-3">
              {grouped.active.length > 0 ? (
                grouped.active.map((b) => (
                  <BookingCard key={b._id} booking={b} onCancel={handleCancel} />
                ))
              ) : (
                <p className="py-6 text-center text-sm text-gray-500">No active bookings</p>
              )}
            </div>
          </Card>

          {/* Completed Bookings */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Completed Bookings</h2>
            <div className="mt-4 space-y-3">
              {grouped.completed.length > 0 ? (
                grouped.completed.map((b) => (
                  <BookingCard key={b._id} booking={b} onReview={handleOpenReview} />
                ))
              ) : (
                <p className="py-6 text-center text-sm text-gray-500">No completed bookings</p>
              )}
            </div>
          </Card>

          {/* Cancelled Bookings */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900">Cancelled Bookings</h2>
            <div className="mt-4 space-y-3">
              {grouped.cancelled.length > 0 ? (
                grouped.cancelled.map((b) => (
                  <BookingCard key={b._id} booking={b} />
                ))
              ) : (
                <p className="py-6 text-center text-sm text-gray-500">No cancelled bookings</p>
              )}
            </div>
          </Card>
        </>
      )}

      {/* Write a Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => {
          setShowReviewModal(false)
          setReviewBookingId(null)
        }}
        title="Write a Review"
      >
        <ReviewForm onSubmit={handleSubmitReview} loading={submitting} />
      </Modal>
    </div>
  )
}

function BookingCard({
  booking,
  onCancel,
  onReview,
}: {
  booking: IBooking
  onCancel?: (id: string) => void
  onReview?: (id: string) => void
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-4">
      <img
        src={booking.equipment?.images?.[0] || ''}
        alt={booking.equipment?.title || 'Equipment'}
        className="h-16 w-16 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/listings/${booking.equipment._id}`}
              className="font-medium text-gray-900 hover:text-indigo-600"
            >
              {booking.equipment.title}
            </Link>
            <p className="text-sm text-gray-500">{booking.equipment.location}</p>
          </div>
          <Badge variant={statusBadge[booking.status] ?? 'warning'} size="sm">
            {booking.status}
          </Badge>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CalendarCheck className="h-3 w-3" />
            {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
          </span>
          <span className="font-medium text-gray-900">${booking.totalCost}</span>
        </div>
        <div className="mt-2 flex gap-2">
          {booking.status === 'completed' && onReview && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onReview(booking._id)}
            >
              <MessageSquare className="mr-1 h-3.5 w-3.5" />
              Write a Review
            </Button>
          )}
          {booking.status === 'pending' && onCancel && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onCancel(booking._id)}
            >
              <XCircle className="mr-1 h-3.5 w-3.5" />
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
