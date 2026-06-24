import { Router } from 'express'
import {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  uploadImages,
} from '../controllers/equipmentController.js'
import { protect, authorize } from '../middlewares/authMiddleware.js'
import upload from '../middlewares/upload.js'

const router = Router()

router.get('/', getEquipment)
router.get('/:id', getEquipmentById)
router.post('/', protect, authorize('owner', 'admin'), upload.array('images', 10), createEquipment)
router.put('/:id', protect, updateEquipment)
router.delete('/:id', protect, deleteEquipment)
router.post('/upload-images', protect, upload.array('images', 10), uploadImages)

export default router
