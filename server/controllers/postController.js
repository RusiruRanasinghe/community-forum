import Post from '../models/Post.js'

// GET /api/posts
export const getPosts = async (req, res) => {
  try {
    const { category, search, page = 1 } = req.query
    const limit = 10
    const skip = (page - 1) * limit

    // Build filter
    const filter = {}
    if (category && category !== 'All') filter.category = category
    if (search) filter.title = { $regex: search, $options: 'i' }

    const posts = await Post.find(filter)
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Post.countDocuments(filter)

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// GET /api/posts/:id
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar bio')

    if (!post) return res.status(404).json({ message: 'Post not found' })

    res.json(post)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// POST /api/posts
export const createPost = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body

    const post = await Post.create({
      title,
      content,
      category,
      tags: tags || [],
      author: req.user._id,
    })

    const populated = await post.populate('author', 'username avatar')
    res.status(201).json(populated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// PUT /api/posts/:id
export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })

    // Only author can edit
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    const { title, content, category, tags } = req.body
    post.title = title || post.title
    post.content = content || post.content
    post.category = category || post.category
    post.tags = tags || post.tags

    const updated = await post.save()
    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// DELETE /api/posts/:id
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    await post.deleteOne()
    res.json({ message: 'Post deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// PUT /api/posts/:id/vote
export const votePost = async (req, res) => {
  try {
    const { type } = req.body // 'up' or 'down'
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found' })

    const userId = req.user._id

    // Remove from both first
    post.upvotes.pull(userId)
    post.downvotes.pull(userId)

    // Add to the right one
    if (type === 'up') post.upvotes.push(userId)
    if (type === 'down') post.downvotes.push(userId)

    await post.save()
    res.json({ upvotes: post.upvotes.length, downvotes: post.downvotes.length })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}