import { Router } from 'express'
import { createReview, getEquipmentReviews, getMyReviews } from '../controllers/reviewController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/', protect, createReview)
router.get('/equipment/:id', getEquipmentReviews)
router.get('/my-reviews', protect, getMyReviews)

export default router
