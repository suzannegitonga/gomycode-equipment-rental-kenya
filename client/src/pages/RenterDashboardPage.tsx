import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  Heart,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  MessageSquare,
} from 'lucide-react'
import { getMyBookings } from '../services/bookings'
import type { IBooking } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import { CardSkeleton } from '../components/SkeletonLoader'
import { useAuthStore } from '../store/authStore'

const statusBadge: Record<string, 'warning' | 'info' | 'success' | 'danger'> = {
  pending: 'warning',
  confirmed: 'info',
  active: 'info',
  completed: 'success',
  cancelled: 'danger',
}

function BookingCard({ booking }: { booking: IBooking }) {
  return (
    <div className="flex items-start gap-4 rounded-lg border border-gray-200 p-4">
      <img
        src={booking.equipment.images[0]}
        alt={booking.equipment.title}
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
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CalendarCheck className="h-3 w-3" />
            {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
          </span>
          <span className="font-medium text-gray-900">${booking.totalCost}</span>
        </div>
        {booking.status === 'completed' && (
          <div className="mt-3">
            <Link to={`/listings/${booking.equipment._id}`}>
              <Button size="sm" variant="outline">
                <MessageSquare className="mr-1 h-3.5 w-3.5" />
                Leave a Review
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default function RenterDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const [bookings, setBookings] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    getMyBookings()
      .then((res) => setBookings(res.data ?? []))
      .catch(() => setError('Failed to load bookings'))
      .finally(() => setLoading(false))
  }, [])

  const activeBookings = bookings.filter((b) =>
    ['pending', 'confirmed', 'active'].includes(b.status),
  )
  const completedBookings = bookings.filter((b) => b.status === 'completed')
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled')

  if (loading) {
    return (
      <div className="space-y-8">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium text-gray-900">Failed to load dashboard</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-gray-500">Here's what's happening with your rentals</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5">
              <CalendarCheck className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{activeBookings.length}</p>
              <p className="text-xs text-gray-500">Active Bookings</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{completedBookings.length}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-pink-50 p-2.5">
              <Heart className="h-5 w-5 text-pink-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">3</p>
              <p className="text-xs text-gray-500">Wishlist Items</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-yellow-50 p-2.5">
              <Star className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
              <p className="text-xs text-gray-500">Total Bookings</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Bookings */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Active Bookings</h2>
          <Link
            to="/renter/bookings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            View all
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {activeBookings.length > 0 ? (
            activeBookings.map((b) => <BookingCard key={b._id} booking={b} />)
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No active bookings</p>
          )}
        </div>
      </Card>

      {/* Recent Bookings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-gray-900">Recently Completed</h2>
          <div className="mt-4 space-y-3">
            {completedBookings.length > 0 ? (
              completedBookings.map((b) => <BookingCard key={b._id} booking={b} />)
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">No completed bookings</p>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900">Cancelled</h2>
          <div className="mt-4 space-y-3">
            {cancelledBookings.length > 0 ? (
              cancelledBookings.map((b) => <BookingCard key={b._id} booking={b} />)
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">No cancelled bookings</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
