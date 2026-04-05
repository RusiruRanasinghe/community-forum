import Comment from '../models/Comment.js'
import Post from '../models/Post.js'

// GET /api/posts/:id/comments
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id, parentComment: null })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })

    // Get replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({ parentComment: comment._id })
          .populate('author', 'username avatar')
          .sort({ createdAt: 1 })
        return { ...comment.toObject(), replies }
      })
    )

    res.json(commentsWithReplies)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// POST /api/posts/:id/comments
export const createComment = async (req, res) => {
  try {
    const { content, parentComment } = req.body

    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })

    const comment = await Comment.create({
      content,
      author: req.user._id,
      post: req.params.id,
      parentComment: parentComment || null,
    })

    // Increment post comment count
    post.commentsCount += 1
    await post.save()

    const populated = await comment.populate('author', 'username avatar')
    res.status(201).json({ ...populated.toObject(), replies: [] })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// DELETE /api/comments/:id
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) return res.status(404).json({ message: 'Comment not found' })

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    // Decrement post comment count
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } })

    await comment.deleteOne()
    res.json({ message: 'Comment deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// PUT /api/comments/:id/vote
export const voteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) return res.status(404).json({ message: 'Comment not found' })

    const userId = req.user._id
    comment.upvotes.pull(userId)

    if (!comment.upvotes.includes(userId)) {
      comment.upvotes.push(userId)
    }

    await comment.save()
    res.json({ upvotes: comment.upvotes.length })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}