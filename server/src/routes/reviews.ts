import { Router } from 'express'

const router = Router()

router.post('/', (_, res) => {
  res.json({ success: true, message: 'Create review route' })
})

router.get('/equipment/:id', (_, res) => {
  res.json({ success: true, message: 'Get equipment reviews route' })
})

export default router
