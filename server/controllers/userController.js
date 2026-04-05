import User from '../models/User.js'
import Post from '../models/Post.js'

// GET /api/users/:username
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')

    if (!user) return res.status(404).json({ message: 'User not found' })

    // Get user's posts
    const posts = await Post.find({ author: user._id })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })

    res.json({ user, posts })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// PUT /api/users/me
export const updateProfile = async (req, res) => {
  try {
    const { bio, avatar } = req.body

    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.bio = bio ?? user.bio
    user.avatar = avatar ?? user.avatar

    const updated = await user.save()

    res.json({
      _id: updated._id,
      username: updated.username,
      email: updated.email,
      bio: updated.bio,
      avatar: updated.avatar,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}