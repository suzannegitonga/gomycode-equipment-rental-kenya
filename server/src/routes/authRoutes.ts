import { Router } from 'express'
import {
  register,
  login,
  getMe,
  verifyEmail,
  updateProfile,
  changePassword,
  uploadProfilePicture,
} from '../controllers/authController.js'
import { protect } from '../middlewares/authMiddleware.js'
import upload from '../middlewares/upload.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/verify-email', verifyEmail)
router.get('/me', protect, getMe)
router.put('/me', protect, updateProfile)
router.put('/change-password', protect, changePassword)
router.post('/upload-profile-pic', protect, upload.single('profilePic'), uploadProfilePicture)

export default router
