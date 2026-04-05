import { useState } from 'react'
import { ArrowUp, Trash2, Reply } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { deleteComment, voteComment, createComment } from '../../services/commentService'
import toast from 'react-hot-toast'

function CommentItem({ comment, postId, onDelete }) {
  const { user } = useAuth()
  const [upvotes, setUpvotes] = useState(comment.upvotes.length)
  const [replies, setReplies] = useState(comment.replies || [])
  const [showReplyBox, setShowReplyBox] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    })
  }

  const handleVote = async () => {
    if (!user) return toast.error('Login to vote')
    try {
      const data = await voteComment(comment._id)
      setUpvotes(data.upvotes)
    } catch {
      toast.error('Failed to vote')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return
    try {
      await deleteComment(comment._id)
      onDelete(comment._id)
      toast.success('Comment deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleReply = async () => {
    if (!replyText.trim()) return toast.error('Reply cannot be empty')
    try {
      setLoading(true)
      const newReply = await createComment(postId, replyText, comment._id)
      setReplies([...replies, newReply])
      setReplyText('')
      setShowReplyBox(false)
      toast.success('Reply added')
    } catch {
      toast.error('Failed to add reply')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">

      {/* Author + Date */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
          {comment.author.username[0].toUpperCase()}
        </div>
        <span className="text-sm font-medium text-gray-700">{comment.author.username}</span>
        <span className="text-gray-300">·</span>
        <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
      </div>

      {/* Content */}
      <p className="text-gray-700 text-sm mb-3">{comment.content}</p>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleVote}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition"
        >
          <ArrowUp size={14} />
          {upvotes}
        </button>

        {user && (
          <button
            onClick={() => setShowReplyBox(!showReplyBox)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition"
          >
            <Reply size={14} />
            Reply
          </button>
        )}

        {user?._id === comment.author._id && (
          <button
            onClick={handleDelete}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition ml-auto"
          >
            <Trash2 size={14} />
            Delete
          </button>
        )}
      </div>

      {/* Reply Box */}
      {showReplyBox && (
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleReply}
            disabled={loading}
            className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? '...' : 'Reply'}
          </button>
        </div>
      )}

      {/* Replies */}
      {replies.length > 0 && (
        <div className="mt-4 ml-6 flex flex-col gap-3 border-l-2 border-gray-100 pl-4">
          {replies.map((reply) => (
            <div key={reply._id} className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                  {reply.author.username[0].toUpperCase()}
                </div>
                <span className="text-xs font-medium text-gray-700">{reply.author.username}</span>
                <span className="text-xs text-gray-400">{formatDate(reply.createdAt)}</span>
              </div>
              <p className="text-sm text-gray-600">{reply.content}</p>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default CommentItem