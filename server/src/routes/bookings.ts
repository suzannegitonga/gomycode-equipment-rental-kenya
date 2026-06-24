import { Router } from 'express'
import {
  createBooking,
  approveBooking,
  rejectBooking,
  completeBooking,
  cancelBooking,
  getMyBookings,
  getMyRentals,
} from '../controllers/bookingController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/', protect, createBooking)
router.put('/:id/approve', protect, approveBooking)
router.put('/:id/reject', protect, rejectBooking)
router.put('/:id/complete', protect, completeBooking)
router.put('/:id/cancel', protect, cancelBooking)
router.get('/my-bookings', protect, getMyBookings)
router.get('/my-rentals', protect, getMyRentals)

export default router
