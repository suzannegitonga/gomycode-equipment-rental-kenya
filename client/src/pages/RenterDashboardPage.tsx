import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  Heart,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
} from 'lucide-react'
import { mockBookings, mockReviews } from '../types/mockData'
import type { IBooking } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import { useAuthStore } from '../store/authStore'

const statusBadge = {
  pending: 'warning' as const,
  confirmed: 'info' as const,
  active: 'info' as const,
  completed: 'success' as const,
  cancelled: 'danger' as const,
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
          <Badge variant={statusBadge[booking.status]} size="sm">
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
      </div>
    </div>
  )
}

export default function RenterDashboardPage() {
  const user = useAuthStore((s) => s.user)

  const { activeBookings, completedBookings, cancelledBookings, pendingReviews } = useMemo(() => {
    const active = mockBookings.filter((b) =>
      ['pending', 'confirmed', 'active'].includes(b.status),
    )
    const completed = mockBookings.filter((b) => b.status === 'completed')
    const cancelled = mockBookings.filter((b) => b.status === 'cancelled')
    const pending = mockReviews.filter((r) => !r.comment)
    return {
      activeBookings: active,
      completedBookings: completed,
      cancelledBookings: cancelled,
      pendingReviews: pending,
    }
  }, [])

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
              <p className="text-2xl font-bold text-gray-900">{pendingReviews.length}</p>
              <p className="text-xs text-gray-500">Pending Reviews</p>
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
          <h2 className="text-lg font-semibold text-gray-900">My Reviews</h2>
          <div className="mt-4 space-y-3">
            {mockReviews.length > 0 ? (
              mockReviews.map((r) => (
                <div key={r._id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{r.equipment.title}</p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{r.comment}</p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">No reviews yet</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
