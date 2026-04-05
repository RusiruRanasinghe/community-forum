import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowUp, ArrowDown, Trash2, ArrowLeft } from 'lucide-react'
import { fetchPostById, votePost, deletePost } from '../services/postService'
import { fetchComments, createComment } from '../services/commentService'
import CommentItem from '../components/comment/CommentItem'
import useAuth from '../hooks/useAuth'
import toast, { Toaster } from 'react-hot-toast'

function PostDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [upvotes, setUpvotes] = useState(0)
  const [downvotes, setDownvotes] = useState(0)
  const [userVote, setUserVote] = useState(null)

  useEffect(() => {
    loadPost()
    loadComments()
  }, [id])

  const loadPost = async () => {
    try {
      const data = await fetchPostById(id)
      setPost(data)
      setUpvotes(data.upvotes.length)
      setDownvotes(data.downvotes.length)
      if (user) {
        if (data.upvotes.includes(user._id)) setUserVote('up')
        if (data.downvotes.includes(user._id)) setUserVote('down')
      }
    } catch {
      toast.error('Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const data = await fetchComments(id)
      setComments(data)
    } catch {
      toast.error('Failed to load comments')
    }
  }

  const handleVote = async (type) => {
    if (!user) return toast.error('Login to vote')
    try {
      const data = await votePost(id, type)
      setUpvotes(data.upvotes)
      setDownvotes(data.downvotes)
      setUserVote(userVote === type ? null : type)
    } catch {
      toast.error('Failed to vote')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await deletePost(id)
      toast.success('Post deleted')
      navigate('/')
    } catch {
      toast.error('Failed to delete post')
    }
  }

  const handleComment = async () => {
    if (!user) return toast.error('Login to comment')
    if (!commentText.trim()) return toast.error('Comment cannot be empty')
    try {
      setSubmitting(true)
      const newComment = await createComment(id, commentText)
      setComments([newComment, ...comments])
      setCommentText('')
      toast.success('Comment added!')
    } catch {
      toast.error('Failed to add comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCommentDelete = (commentId) => {
    setComments(comments.filter((c) => c._id !== commentId))
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="bg-white rounded-2xl p-6 mb-4">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-full mb-2" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    )
  }

  if (!post) return <div className="text-center py-20 text-gray-400">Post not found.</div>

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster position="top-center" />

      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-blue-600 transition mb-4"
      >
        <ArrowLeft size={16} />
        Back to feed
      </button>

      {/* Post Card */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">

        {/* Author + Meta */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
            {post.author.username[0].toUpperCase()}
          </div>
          <div>
            <Link
              to={`/profile/${post.author.username}`}
              className="text-sm font-medium text-gray-700 hover:text-blue-600 transition"
            >
              {post.author.username}
            </Link>
            <p className="text-xs text-gray-400">{formatDate(post.createdAt)}</p>
          </div>
          <span className="ml-auto bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full">
            {post.category}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-800 mb-3">{post.title}</h1>

        {/* Content */}
        <p className="text-gray-600 leading-relaxed mb-4">{post.content}</p>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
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

        {/* Vote + Delete Row */}
        <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
          <button
            onClick={() => handleVote('up')}
            className={`flex items-center gap-1.5 text-sm font-medium transition ${
              userVote === 'up' ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'
            }`}
          >
            <ArrowUp size={16} /> {upvotes}
          </button>
          <button
            onClick={() => handleVote('down')}
            className={`flex items-center gap-1.5 text-sm font-medium transition ${
              userVote === 'down' ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <ArrowDown size={16} /> {downvotes}
          </button>

          {user?._id === post.author._id && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition ml-auto"
            >
              <Trash2 size={16} />
              Delete Post
            </button>
          )}
        </div>
      </div>

      {/* Comment Box */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="text-base font-semibold text-gray-800 mb-3">
          {comments.length} Comments
        </h2>
        {user ? (
          <div className="flex gap-2">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button
              onClick={handleComment}
              disabled={submitting}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 self-end"
            >
              {submitting ? '...' : 'Post'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            <Link to="/login" className="text-blue-600 hover:underline">Login</Link> to leave a comment.
          </p>
        )}
      </div>

      {/* Comments List */}
      <div className="flex flex-col gap-4">
        {comments.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">
            No comments yet. Be the first!
          </div>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              postId={id}
              onDelete={handleCommentDelete}
            />
          ))
        )}
      </div>

    </div>
  )
}

export default PostDetail