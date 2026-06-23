import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function GuestRoute() {
  const { isAuthenticated, user } = useAuthStore()

  if (isAuthenticated && user) {
    const dashboardPath =
      user.role === 'admin' ? '/admin/dashboard' : `/${user.role}/dashboard`
    return <Navigate to={dashboardPath} replace />
  }

  return <Outlet />
}
