import { Router } from 'express'
import { createReview, getEquipmentReviews } from '../controllers/reviewController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/', protect, createReview)
router.get('/equipment/:id', getEquipmentReviews)

export default router
