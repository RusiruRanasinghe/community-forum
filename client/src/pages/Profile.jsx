import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchUserProfile, updateProfile } from '../services/userService'
import PostCard from '../components/post/PostCard'
import useAuth from '../hooks/useAuth'
import toast, { Toaster } from 'react-hot-toast'
import { Pencil, X, Check } from 'lucide-react'

function Profile() {
  const { username } = useParams()
  const { user, setUser } = useAuth()

  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  const isOwner = user?.username === username

  useEffect(() => {
    loadProfile()
  }, [username])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await fetchUserProfile(username)
      setProfile(data.user)
      setPosts(data.posts)
      setBio(data.user.bio || '')
    } catch {
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const updated = await updateProfile({ bio })
      setProfile({ ...profile, bio: updated.bio })

      // Update user in context + localStorage
      const updatedUser = { ...user, bio: updated.bio }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))

      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long', year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="bg-white rounded-2xl p-6 mb-6">
          <div className="w-16 h-16 bg-gray-200 rounded-full mb-4" />
          <div className="h-5 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-gray-400">User not found.</div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster position="top-center" />

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">

        {/* Avatar + Name */}
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl flex-shrink-0">
            {profile.username[0].toUpperCase()}
          </div>

          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">{profile.username}</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              Joined {formatDate(profile.createdAt)}
            </p>

            {/* Bio */}
            <div className="mt-3">
              {editing ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Write something about yourself..."
                    maxLength={200}
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                  <p className="text-xs text-gray-400 text-right">{bio.length}/200</p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      <Check size={14} />
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => {
                        setEditing(false)
                        setBio(profile.bio || '')
                      }}
                      className="flex items-center gap-1.5 bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-200 transition"
                    >
                      <X size={14} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <p className="text-sm text-gray-500 flex-1">
                    {profile.bio || (isOwner ? 'No bio yet. Click edit to add one!' : 'No bio.')}
                  </p>
                  {isOwner && (
                    <button
                      onClick={() => setEditing(true)}
                      className="text-gray-400 hover:text-blue-600 transition flex-shrink-0"
                    >
                      <Pencil size={15} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-5 pt-5 border-t border-gray-100">
          <div className="text-center">
            <p className="text-xl font-bold text-gray-800">{posts.length}</p>
            <p className="text-xs text-gray-400">Posts</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-gray-800">
              {posts.reduce((sum, p) => sum + p.upvotes.length, 0)}
            </p>
            <p className="text-xs text-gray-400">Upvotes received</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-gray-800">
              {posts.reduce((sum, p) => sum + p.commentsCount, 0)}
            </p>
            <p className="text-xs text-gray-400">Comments received</p>
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <h2 className="text-base font-semibold text-gray-700 mb-4">
        Posts by {profile.username}
      </h2>

      {posts.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-2xl">
          <p>No posts yet.</p>
          {isOwner && (
            <Link
              to="/create"
              className="text-blue-600 text-sm hover:underline mt-2 inline-block"
            >
              Create your first post →
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

    </div>
  )
}

export default Profile