import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Package,
  Eye,
  DollarSign,
  CalendarCheck,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { getMyRentals, approveBooking, rejectBooking } from '../services/bookings'
import { getListings } from '../services/equipmentService'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import type { IBooking, IEquipment } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'
import { CardSkeleton } from '../components/SkeletonLoader'

const statusBadge: Record<string, 'warning' | 'info' | 'success' | 'danger'> = {
  pending: 'warning',
  confirmed: 'info',
  active: 'info',
  completed: 'success',
  cancelled: 'danger',
}

const statsPlaceholder = [
  { month: 'Jan', earnings: 0, bookings: 0 },
  { month: 'Feb', earnings: 0, bookings: 0 },
  { month: 'Mar', earnings: 0, bookings: 0 },
  { month: 'Apr', earnings: 0, bookings: 0 },
  { month: 'May', earnings: 0, bookings: 0 },
  { month: 'Jun', earnings: 0, bookings: 0 },
  { month: 'Jul', earnings: 0, bookings: 0 },
]

export default function OwnerDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { addToast } = useUIStore()
  const navigate = useNavigate()

  const [listings, setListings] = useState<IEquipment[]>([])
  const [rentals, setRentals] = useState<IBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([
      getListings({ page: '1', limit: '100' }),
      getMyRentals(),
    ])
      .then(([listingsRes, rentalsRes]) => {
        setListings(listingsRes.data ?? [])
        setRentals(rentalsRes.data ?? [])
      })
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false))
  }, [])

  const handleApprove = async (id: string) => {
    try {
      await approveBooking(id)
      setRentals((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: 'confirmed' as const } : r)),
      )
      addToast('success', 'Booking approved')
    } catch {
      addToast('error', 'Failed to approve booking')
    }
  }

  const handleReject = async (id: string) => {
    try {
      await rejectBooking(id)
      setRentals((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: 'cancelled' as const } : r)),
      )
      addToast('success', 'Booking rejected')
    } catch {
      addToast('error', 'Failed to reject booking')
    }
  }

  const totalEarnings = rentals
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.totalCost, 0)

  const totalViews = listings.reduce((sum, l) => sum + l.reviewCount * 10, 0)

  const upcomingRentals = rentals.filter((b) =>
    ['pending', 'confirmed'].includes(b.status),
  )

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

  const maxEarning = Math.max(...statsPlaceholder.map((e) => e.earnings), 1)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Your equipment rental business overview</p>
        </div>
        <Button onClick={() => navigate('/owner/listings/new')}>
          <PlusCircle className="mr-1 h-4 w-4" />
          Add Listing
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2.5">
              <Package className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{listings.length}</p>
              <p className="text-xs text-gray-500">Total Listings</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5">
              <ToggleRight className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {listings.filter((l) => l.isAvailable).length}
              </p>
              <p className="text-xs text-gray-500">Active</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5">
              <Eye className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalViews}</p>
              <p className="text-xs text-gray-500">Total Views</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5">
              <CalendarCheck className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{rentals.length}</p>
              <p className="text-xs text-gray-500">Bookings</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${totalEarnings}</p>
              <p className="text-xs text-gray-500">Earnings</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Earnings Chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              <TrendingUp className="mr-1 inline h-5 w-5 text-green-500" />
              Earnings Overview
            </h2>
            <span className="text-xs text-gray-400">Last 7 months</span>
          </div>
          <div className="mt-6">
            <div className="flex items-end gap-2" style={{ height: '180px' }}>
              {statsPlaceholder.map((m) => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs font-medium text-gray-700">
                    ${m.earnings}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-indigo-500 transition-all hover:bg-indigo-600"
                    style={{
                      height: `${(m.earnings / maxEarning) * 100}%`,
                      minHeight: m.earnings > 0 ? '8px' : '0',
                    }}
                  />
                  <span className="text-xs text-gray-500">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Upcoming Bookings / Incoming Requests */}
        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Clock className="h-5 w-5 text-yellow-500" />
            Incoming Requests
          </h2>
          <div className="mt-4 space-y-3">
            {upcomingRentals.length > 0 ? (
              upcomingRentals.map((b) => (
                <div
                  key={b._id}
                  className="rounded-lg border border-gray-100 p-3 hover:border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {b.equipment.title}
                    </p>
                    <Badge variant={statusBadge[b.status] ?? 'warning'} size="sm">
                      {b.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <CalendarCheck className="h-3 w-3" />
                    {new Date(b.startDate).toLocaleDateString()} -{' '}
                    {new Date(b.endDate).toLocaleDateString()}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">${b.totalCost}</p>
                  {b.status === 'pending' && (
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleApprove(b._id)}
                      >
                        <CheckCircle className="mr-1 h-3 w-3" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(b._id)}
                      >
                        <XCircle className="mr-1 h-3 w-3" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">
                No incoming requests
              </p>
            )}
            <Link
              to="/owner/rentals"
              className="block text-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              View all rentals
            </Link>
          </div>
        </Card>
      </div>

      {/* Manage Listings */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Your Listings</h2>
          <Link
            to="/owner/listings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Manage all
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-medium text-gray-500 uppercase">
                <th className="pb-3 pr-4">Equipment</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Bookings</th>
                <th className="pb-3 pr-4">Rating</th>
                <th className="pb-3 pr-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {listings.length > 0 ? (
                listings.map((l) => (
                  <tr key={l._id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={l.images[0]}
                          alt=""
                          className="h-10 w-10 rounded object-cover"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{l.title}</p>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin className="h-3 w-3" />
                            {l.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">${l.dailyRate}/day</td>
                    <td className="py-3 pr-4">
                      <Badge variant={l.isAvailable ? 'success' : 'danger'} size="sm">
                        {l.isAvailable ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">{l.reviewCount}</td>
                    <td className="py-3 pr-4">{l.averageRating.toFixed(1)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/owner/listings/${l._id}/edit`)}
                        >
                          Edit
                        </Button>
                        <button className="text-gray-400 hover:text-gray-600">
                          {l.isAvailable ? (
                            <ToggleRight className="h-5 w-5 text-green-500" />
                          ) : (
                            <ToggleLeft className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-gray-500">
                    No listings yet. Create your first listing!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
