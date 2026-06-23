import { Router } from 'express'
import {
  createCheckoutSession,
  getPaymentHistory,
  processRefund,
} from '../controllers/paymentController.js'
import { protect, authorize } from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/create-checkout-session', protect, createCheckoutSession)
router.get('/history', protect, getPaymentHistory)
router.post('/refund', protect, authorize('admin'), processRefund)

export default router
