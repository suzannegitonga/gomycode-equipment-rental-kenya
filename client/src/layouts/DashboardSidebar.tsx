import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  Heart,
  ListChecks,
  PlusCircle,
  Users,
  BookOpen,
  Star,
  X,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import type { Role } from '../types'

interface SidebarItem {
  label: string
  icon: React.ReactNode
  path: string
}

const renterItems: SidebarItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, path: '/renter/dashboard' },
  { label: 'My Bookings', icon: <CalendarCheck className="h-5 w-5" />, path: '/renter/bookings' },
  { label: 'Wishlist', icon: <Heart className="h-5 w-5" />, path: '/renter/wishlist' },
  { label: 'My Reviews', icon: <Star className="h-5 w-5" />, path: '/renter/reviews' },
]

const ownerItems: SidebarItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, path: '/owner/dashboard' },
  { label: 'My Listings', icon: <ListChecks className="h-5 w-5" />, path: '/owner/listings' },
  { label: 'Add Listing', icon: <PlusCircle className="h-5 w-5" />, path: '/owner/listings/new' },
  { label: 'My Rentals', icon: <BookOpen className="h-5 w-5" />, path: '/owner/rentals' },
  { label: 'Reviews', icon: <Star className="h-5 w-5" />, path: '/owner/reviews' },
]

const adminItems: SidebarItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, path: '/admin/dashboard' },
  { label: 'Users', icon: <Users className="h-5 w-5" />, path: '/admin/users' },
  { label: 'Bookings', icon: <CalendarCheck className="h-5 w-5" />, path: '/admin/bookings' },
]

const roleItems: Record<Role, SidebarItem[]> = {
  renter: renterItems,
  owner: ownerItems,
  admin: adminItems,
}

export default function DashboardSidebar() {
  const user = useAuthStore((s) => s.user)
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  if (!user) return null

  const items = roleItems[user.role]

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-64 border-r border-gray-200
          bg-white transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `.trim()}
      >
        <div className="flex items-center justify-between border-b px-4 py-3 lg:hidden">
          <span className="text-sm font-semibold text-gray-900">Menu</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
