import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import { MainLayout, DashboardLayout, AuthLayout } from './layouts'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import EmailVerificationPage from './pages/EmailVerificationPage'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  return (
    <Routes>
      {/* Public routes with Navbar + Footer */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<div>Home Page</div>} />
        <Route path="/listings" element={<div>Browse Listings</div>} />
        <Route path="/listings/:id" element={<div>Listing Details</div>} />
        <Route path="/how-it-works" element={<div>How it Works</div>} />
        <Route path="/contact" element={<div>Contact Us</div>} />
      </Route>

      {/* Guest-only routes (redirect to dashboard if logged in) */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
        </Route>
      </Route>

      {/* Protected routes - any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/checkout/:bookingId" element={<div>Checkout Page</div>} />
        <Route path="/booking/success" element={<div>Booking Success</div>} />
        <Route path="/booking/failed" element={<div>Booking Failed</div>} />
        <Route path="/booking/pending" element={<div>Booking Pending</div>} />
      </Route>

      {/* Renter dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['renter']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/renter/dashboard" element={<div>Renter Dashboard</div>} />
          <Route path="/renter/bookings" element={<div>My Bookings</div>} />
          <Route path="/renter/wishlist" element={<div>Wishlist</div>} />
          <Route path="/renter/reviews" element={<div>My Reviews</div>} />
        </Route>
      </Route>

      {/* Owner dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/owner/dashboard" element={<div>Owner Dashboard</div>} />
          <Route path="/owner/listings" element={<div>My Listings</div>} />
          <Route path="/owner/listings/new" element={<div>Create Listing</div>} />
          <Route path="/owner/listings/:id/edit" element={<div>Edit Listing</div>} />
          <Route path="/owner/rentals" element={<div>My Rentals</div>} />
          <Route path="/owner/reviews" element={<div>Owner Reviews</div>} />
        </Route>
      </Route>

      {/* Admin dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
          <Route path="/admin/users" element={<div>Manage Users</div>} />
          <Route path="/admin/bookings" element={<div>Manage Bookings</div>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
