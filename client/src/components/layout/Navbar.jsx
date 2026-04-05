import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

function Navbar() {
  const { user, logout } = useAuth()

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-blue-600">
          Community Forum
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                + New Post
              </Link>
              <Link
                to={`/profile/${user.username}`}
                className="text-gray-600 text-sm font-medium hover:text-blue-600 transition"
              >
                {user.username}
              </Link>
              <button
                onClick={logout}
                className="text-gray-600 text-sm font-medium hover:text-red-500 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-600 text-sm font-medium hover:text-blue-600 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  )
}

export default Navbar