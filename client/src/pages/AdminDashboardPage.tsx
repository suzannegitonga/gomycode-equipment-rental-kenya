import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Package,
  CalendarCheck,
  DollarSign,
  Shield,
  TrendingUp,
} from 'lucide-react'
import { mockUsers, mockListings, mockBookings, mockOwnerEarnings } from '../types/mockData'
import Card from '../components/Card'
import Badge from '../components/Badge'

export default function AdminDashboardPage() {
  const stats = useMemo(() => {
    const totalUsers = mockUsers.length
    const totalListings = mockListings.length
    const totalBookings = mockBookings.length
    const totalRevenue = mockOwnerEarnings.reduce((sum, m) => sum + m.earnings, 0)
    const pendingBookings = mockBookings.filter((b) => b.status === 'pending').length
    return { totalUsers, totalListings, totalBookings, totalRevenue, pendingBookings }
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Platform overview and management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2.5">
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              <p className="text-xs text-gray-500">Total Users</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalListings}</p>
              <p className="text-xs text-gray-500">Listings</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5">
              <CalendarCheck className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
              <p className="text-xs text-gray-500">Bookings</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-yellow-50 p-2.5">
              <Shield className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingBookings}</p>
              <p className="text-xs text-gray-500">Pending</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue}</p>
              <p className="text-xs text-gray-500">Revenue</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Users */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
            <Link to="/admin/users" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {mockUsers.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                </div>
                <Badge variant={u.role === 'admin' ? 'danger' : u.role === 'owner' ? 'info' : 'default'} size="sm">
                  {u.role}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Bookings */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {mockBookings.slice(0, 4).map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{b.equipment.title}</p>
                  <p className="text-xs text-gray-500">
                    {b.renter.name} &middot; ${b.totalCost}
                  </p>
                </div>
                <Badge
                  variant={
                    b.status === 'pending'
                      ? 'warning'
                      : b.status === 'cancelled'
                        ? 'danger'
                        : b.status === 'completed'
                          ? 'success'
                          : 'info'
                  }
                  size="sm"
                >
                  {b.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
