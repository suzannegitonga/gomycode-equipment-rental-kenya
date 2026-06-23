import { useMemo } from 'react'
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
} from 'lucide-react'
import { mockListings, mockBookings, mockOwnerEarnings } from '../types/mockData'
import { useAuthStore } from '../store/authStore'
import type { IBooking } from '../types'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Button from '../components/Button'

const maxEarning = Math.max(...mockOwnerEarnings.map((e) => e.earnings))

function statusBadge(status: IBooking['status']) {
  const map: Record<string, 'warning' | 'info' | 'success' | 'danger'> = {
    pending: 'warning',
    confirmed: 'info',
    active: 'info',
    completed: 'success',
    cancelled: 'danger',
  }
  return map[status]
}

export default function OwnerDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const totalListings = mockListings.length
    const activeListings = mockListings.filter((l) => l.isAvailable).length
    const totalBookings = mockBookings.length
    const totalEarnings = mockOwnerEarnings.reduce((sum, m) => sum + m.earnings, 0)
    const totalViews = mockListings.reduce((sum, l) => sum + l.reviewCount * 10, 0)
    return { totalListings, activeListings, totalBookings, totalEarnings, totalViews }
  }, [])

  const upcomingBookings = useMemo(
    () => mockBookings.filter((b) => ['pending', 'confirmed'].includes(b.status)),
    [],
  )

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
              <p className="text-2xl font-bold text-gray-900">{stats.totalListings}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.activeListings}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.totalViews}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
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
              <p className="text-2xl font-bold text-gray-900">${stats.totalEarnings}</p>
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
              {mockOwnerEarnings.map((m) => (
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

        {/* Upcoming Bookings */}
        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Clock className="h-5 w-5 text-yellow-500" />
            Upcoming Bookings
          </h2>
          <div className="mt-4 space-y-3">
            {upcomingBookings.length > 0 ? (
              upcomingBookings.map((b) => (
                <div
                  key={b._id}
                  className="rounded-lg border border-gray-100 p-3 hover:border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {b.equipment.title}
                    </p>
                    <Badge variant={statusBadge(b.status)} size="sm">
                      {b.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <CalendarCheck className="h-3 w-3" />
                    {new Date(b.startDate).toLocaleDateString()} -{' '}
                    {new Date(b.endDate).toLocaleDateString()}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">${b.totalCost}</p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">
                No upcoming bookings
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
              {mockListings.map((l) => (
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
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
