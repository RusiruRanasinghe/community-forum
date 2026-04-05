import express from 'express'
import { getUserProfile, updateProfile } from '../controllers/userController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/:username', getUserProfile)
router.put('/me', protect, updateProfile)

export default router