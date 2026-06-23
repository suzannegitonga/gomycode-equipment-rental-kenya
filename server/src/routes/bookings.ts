import { Router } from 'express'

const router = Router()

router.post('/', (_, res) => {
  res.json({ success: true, message: 'Create booking route' })
})

router.put('/:id/approve', (_, res) => {
  res.json({ success: true, message: 'Approve booking route' })
})

router.put('/:id/reject', (_, res) => {
  res.json({ success: true, message: 'Reject booking route' })
})

router.put('/:id/complete', (_, res) => {
  res.json({ success: true, message: 'Complete booking route' })
})

router.get('/my-bookings', (_, res) => {
  res.json({ success: true, message: 'Get my bookings route' })
})

router.get('/my-rentals', (_, res) => {
  res.json({ success: true, message: 'Get my rentals route' })
})

export default router
