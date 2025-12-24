import { Link, useNavigate } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import { useAuthRole } from '@hooks/useAuthRole';
import { LayoutDashboard, FileText, Trophy, Settings, Shield, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { isSignedIn } = useUser();
  const { isAdmin } = useAuthRole();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">ExamPlatform</span>
          </Link>

          {/* Navigation */}
          {isSignedIn && (
            <div className="hidden md:flex items-center space-x-1">
              <NavLink to="/dashboard" icon={LayoutDashboard}>
                Dashboard
              </NavLink>
              <NavLink to="/exams" icon={FileText}>
                Exams
              </NavLink>
              <NavLink to="/ai-practice" icon={Sparkles}>
                AI Practice
              </NavLink>
              <NavLink to="/leaderboard" icon={Trophy}>
                Leaderboard
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" icon={Settings}>
                  Admin
                </NavLink>
              )}
            </div>
          )}

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: 'w-9 h-9',
                  },
                }}
              />
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 text-sm font-medium text-dark-300 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, icon: Icon, children }) {
  return (
    <Link
      to={to}
      className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-dark-300 hover:text-white hover:bg-dark-800/50 rounded-lg transition-all"
    >
      <Icon className="w-4 h-4" />
      <span>{children}</span>
    </Link>
  );
}
