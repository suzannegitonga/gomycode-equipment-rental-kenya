import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import { useAuthStore } from './store/authStore'
import { MainLayout, DashboardLayout, AuthLayout } from './layouts'
import {
  LoginPage,
  RegisterPage,
  EmailVerificationPage,
  ProfilePage,
  BrowsePage,
  ListingDetailsPage,
  CreateListingPage,
  EditListingPage,
  CheckoutPage,
  BookingSuccessPage,
  BookingFailurePage,
  BookingPendingPage,
  RenterDashboardPage,
  OwnerDashboardPage,
  AdminDashboardPage,
  WishlistPage,
  ChatPage,
  MyReviewsPage,
  MyListingsPage,
  MyBookingsPage,
} from './pages'

export default function App() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth)
  const isInitialized = useAuthStore((s) => s.isInitialized)

  useEffect(() => {
    if (!isInitialized) {
      initializeAuth()
    }
  }, [initializeAuth, isInitialized])

  return (
    <Routes>
      {/* Public routes with Navbar + Footer */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<div>Home Page</div>} />
        <Route path="/listings" element={<BrowsePage />} />
        <Route path="/listings/:id" element={<ListingDetailsPage />} />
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
        <Route path="/checkout/:bookingId" element={<CheckoutPage />} />
        <Route path="/booking/success" element={<BookingSuccessPage />} />
        <Route path="/booking/failed" element={<BookingFailurePage />} />
        <Route path="/booking/pending" element={<BookingPendingPage />} />
        <Route path="/chat" element={<ChatPage />} />
      </Route>

      {/* Renter dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['renter']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/renter/dashboard" element={<RenterDashboardPage />} />
          <Route path="/renter/bookings" element={<MyBookingsPage />} />
          <Route path="/renter/wishlist" element={<WishlistPage />} />
          <Route path="/renter/reviews" element={<MyReviewsPage />} />
        </Route>
      </Route>

      {/* Owner dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
          <Route path="/owner/listings" element={<MyListingsPage />} />
          <Route path="/owner/listings/new" element={<CreateListingPage />} />
          <Route path="/owner/listings/:id/edit" element={<EditListingPage />} />
          <Route path="/owner/rentals" element={<div>My Rentals</div>} />
          <Route path="/owner/reviews" element={<MyReviewsPage />} />
        </Route>
      </Route>

      {/* Admin dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<div>Manage Users</div>} />
          <Route path="/admin/bookings" element={<div>Manage Bookings</div>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
