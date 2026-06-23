import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<div>Home Page</div>} />
      <Route path="/login" element={<div>Login Page</div>} />
      <Route path="/register" element={<div>Register Page</div>} />
      <Route path="/verify-email" element={<div>Verify Email Page</div>} />

      {/* Protected routes - any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<div>Profile Page</div>} />
      </Route>

      {/* Protected routes - renters only */}
      <Route element={<ProtectedRoute allowedRoles={['renter']} />}>
        <Route path="/renter/dashboard" element={<div>Renter Dashboard</div>} />
        <Route path="/renter/bookings" element={<div>My Bookings</div>} />
        <Route path="/renter/wishlist" element={<div>Wishlist</div>} />
      </Route>

      {/* Protected routes - owners only */}
      <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
        <Route path="/owner/dashboard" element={<div>Owner Dashboard</div>} />
        <Route path="/owner/listings" element={<div>My Listings</div>} />
        <Route path="/owner/listings/new" element={<div>Create Listing</div>} />
        <Route path="/owner/listings/:id/edit" element={<div>Edit Listing</div>} />
        <Route path="/owner/rentals" element={<div>My Rentals</div>} />
      </Route>

      {/* Protected routes - admin only */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
        <Route path="/admin/users" element={<div>Manage Users</div>} />
        <Route path="/admin/bookings" element={<div>Manage Bookings</div>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
