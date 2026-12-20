import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-700 to-blue-600 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">Q</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">QueueWise</span>
        </Link>

        {/* Right side */}
        {user && (
          <div className="flex items-center gap-3">
            {/* User info — hidden on small screens */}
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm leading-tight">
                <p className="text-white font-medium">{user.name}</p>
              </div>
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full capitalize font-medium">
                {user.role}
              </span>
            </div>

            <div className="w-px h-5 bg-white/20 hidden sm:block" />

            <button
              onClick={handleLogout}
              className="text-sm text-white/80 hover:text-white font-medium transition-colors"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
