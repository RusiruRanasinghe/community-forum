import { Link } from 'react-router-dom'
import { ArrowUp, ArrowDown, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { votePost } from '../../services/postService'
import toast from 'react-hot-toast'

function PostCard({ post }) {
  const { user } = useAuth()
  const [upvotes, setUpvotes] = useState(post.upvotes.length)
  const [downvotes, setDownvotes] = useState(post.downvotes.length)
  const [userVote, setUserVote] = useState(() => {
    if (!user) return null
    if (post.upvotes.includes(user._id)) return 'up'
    if (post.downvotes.includes(user._id)) return 'down'
    return null
  })

  const handleVote = async (type) => {
    if (!user) return toast.error('Login to vote')

    try {
      const data = await votePost(post._id, type)
      setUpvotes(data.upvotes)
      setDownvotes(data.downvotes)
      setUserVote(userVote === type ? null : type)
    } catch {
      toast.error('Failed to vote')
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition">

      {/* Top Row — author + date + category */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
          {post.author.username[0].toUpperCase()}
        </div>
        <span className="text-sm font-medium text-gray-700">
          {post.author.username}
        </span>
        <span className="text-gray-300">·</span>
        <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
        <span className="ml-auto bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full">
          {post.category}
        </span>
      </div>

      {/* Title */}
      <Link to={`/posts/${post._id}`}>
        <h2 className="text-lg font-semibold text-gray-800 hover:text-blue-600 transition mb-2">
          {post.title}
        </h2>
      </Link>

      {/* Content Preview */}
      <p className="text-gray-500 text-sm line-clamp-2 mb-4">
        {post.content}
      </p>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="bg-gray-100 text-gray-500 text-xs px-2.5 py-1 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Bottom Row — votes + comments */}
      <div className="flex items-center gap-4 pt-3 border-t border-gray-100">

        {/* Upvote */}
        <button
          onClick={() => handleVote('up')}
          className={`flex items-center gap-1.5 text-sm font-medium transition ${
            userVote === 'up'
              ? 'text-blue-600'
              : 'text-gray-400 hover:text-blue-600'
          }`}
        >
          <ArrowUp size={16} />
          {upvotes}
        </button>

        {/* Downvote */}
        <button
          onClick={() => handleVote('down')}
          className={`flex items-center gap-1.5 text-sm font-medium transition ${
            userVote === 'down'
              ? 'text-red-500'
              : 'text-gray-400 hover:text-red-500'
          }`}
        >
          <ArrowDown size={16} />
          {downvotes}
        </button>

        {/* Comments */}
        <Link
          to={`/posts/${post._id}`}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-blue-600 transition ml-auto"
        >
          <MessageCircle size={16} />
          {post.commentsCount} comments
        </Link>

      </div>
    </div>
  )
}

export default PostCard