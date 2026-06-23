import { Router } from 'express'

const router = Router()

router.post('/create-checkout-session', (_, res) => {
  res.json({ success: true, message: 'Create checkout session route' })
})

router.get('/history', (_, res) => {
  res.json({ success: true, message: 'Get payment history route' })
})

router.post('/refund', (_, res) => {
  res.json({ success: true, message: 'Process refund route' })
})

export default router
