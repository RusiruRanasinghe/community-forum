import express from 'express'
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  votePost,
} from '../controllers/postController.js'
import { protect } from '../middleware/authMiddleware.js'
import { getComments, createComment } from '../controllers/commentController.js'


const router = express.Router()

router.get('/', getPosts)
router.get('/:id', getPostById)
router.post('/', protect, createPost)
router.put('/:id', protect, updatePost)
router.delete('/:id', protect, deletePost)
router.put('/:id/vote', protect, votePost)
router.get('/:id/comments', getComments)
router.post('/:id/comments', protect, createComment)


export default router