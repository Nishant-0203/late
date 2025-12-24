import { useState, useEffect } from 'react';
import { SignUp, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Shield } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();
  const [selectedRole, setSelectedRole] = useState(null);
  const [showSignUp, setShowSignUp] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      navigate('/dashboard');
    }
  }, [isSignedIn, navigate]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setShowSignUp(true);
  };

  if (!showSignUp) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create Your Account</h1>
            <p className="text-dark-400">Choose your account type to get started</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Student/User Card */}
            <button
              onClick={() => handleRoleSelect('user')}
              className="bg-dark-900 border-2 border-dark-800 hover:border-primary-500 rounded-xl p-8 transition-all group"
            >
              <div className="w-16 h-16 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-500/20 transition-colors">
                <UserCircle className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Student Account</h3>
              <p className="text-dark-400 text-sm mb-4">
                Take exams, track your progress, and view results
              </p>
              <div className="space-y-2 text-left">
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  <span>Access available exams</span>
                </div>
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  <span>View performance analytics</span>
                </div>
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  <span>Earn achievement badges</span>
                </div>
              </div>
              <div className="mt-6 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
                Continue as Student
              </div>
            </button>

            {/* Admin Card */}
            <button
              onClick={() => handleRoleSelect('admin')}
              className="bg-dark-900 border-2 border-dark-800 hover:border-purple-500 rounded-xl p-8 transition-all group"
            >
              <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-500/20 transition-colors">
                <Shield className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Admin Account</h3>
              <p className="text-dark-400 text-sm mb-4">
                Create exams, manage users, and view analytics
              </p>
              <div className="space-y-2 text-left">
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Create & manage exams</span>
                </div>
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>AI-powered question generation</span>
                </div>
                <div className="flex items-center space-x-2 text-dark-300 text-sm">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Access admin analytics</span>
                </div>
              </div>
              <div className="mt-6 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors">
                Continue as Admin
              </div>
            </button>
          </div>

          <div className="text-center mt-6">
            <p className="text-dark-400">
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-primary-400 hover:text-primary-300 font-medium"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-4 text-center">
          <button
            onClick={() => setShowSignUp(false)}
            className="text-dark-400 hover:text-white text-sm mb-4 inline-flex items-center"
          >
            ← Back to role selection
          </button>
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg">
            {selectedRole === 'admin' ? (
              <>
                <Shield className="w-4 h-4 text-purple-400" />
                <span className="text-white font-medium">Admin Account</span>
              </>
            ) : (
              <>
                <UserCircle className="w-4 h-4 text-blue-400" />
                <span className="text-white font-medium">Student Account</span>
              </>
            )}
          </div>
        </div>

        <SignUp
          appearance={{
            elements: {
              rootBox: 'w-full',
              card: 'bg-dark-900 border border-dark-800 shadow-xl',
            },
          }}
          publicMetadata={{ role: selectedRole }}
          signInUrl="/login"
          redirectUrl="/dashboard"
        />
      </div>
    </div>
  );
}
