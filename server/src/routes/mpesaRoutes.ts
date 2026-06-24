import { Router } from 'express'
import {
  initiateSTKPush,
  handleCallback,
} from '../controllers/mpesaController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()

router.post('/stk-push', protect, initiateSTKPush)
router.post('/callback', handleCallback)

export default router
