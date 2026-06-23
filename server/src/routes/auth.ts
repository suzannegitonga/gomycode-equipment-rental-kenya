import { Router } from 'express'

const router = Router()

router.post('/register', (_, res) => {
  res.json({ success: true, message: 'Register route' })
})

router.post('/login', (_, res) => {
  res.json({ success: true, message: 'Login route' })
})

router.post('/verify-email', (_, res) => {
  res.json({ success: true, message: 'Verify email route' })
})

router.get('/me', (_, res) => {
  res.json({ success: true, message: 'Get current user route' })
})

router.put('/me', (_, res) => {
  res.json({ success: true, message: 'Update profile route' })
})

router.put('/change-password', (_, res) => {
  res.json({ success: true, message: 'Change password route' })
})

export default router
