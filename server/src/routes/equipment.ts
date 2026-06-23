import { Router } from 'express'

const router = Router()

router.get('/', (_, res) => {
  res.json({ success: true, message: 'Get all equipment route' })
})

router.get('/:id', (_, res) => {
  res.json({ success: true, message: 'Get equipment by ID route' })
})

router.post('/', (_, res) => {
  res.json({ success: true, message: 'Create equipment route' })
})

router.put('/:id', (_, res) => {
  res.json({ success: true, message: 'Update equipment route' })
})

router.delete('/:id', (_, res) => {
  res.json({ success: true, message: 'Delete equipment route' })
})

export default router
