import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { GraduationCap, Shield } from 'lucide-react';
import { useUIStore } from '@store/uiStore';
import api from '@services/api';

export default function RoleSelection() {
  const { user } = useUser();
  const navigate = useNavigate();
  const { showNotification } = useUIStore();
  const [selectedRole, setSelectedRole] = useState('user');
  const [adminCode, setAdminCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedRole === 'admin' && !adminCode) {
      showNotification('error', 'Please enter admin access code');
      return;
    }

    try {
      setLoading(true);
      
      // Update role in backend (backend will also update Clerk metadata)
      const response = await api.post('/api/users/set-role', {
        role: selectedRole,
        adminCode: selectedRole === 'admin' ? adminCode : undefined,
      });

      if (response.data.success) {
        showNotification('success', `Role set as ${selectedRole === 'admin' ? 'Admin' : 'Student'}`);
        
        // Force page reload to refresh Clerk session with new metadata
        window.location.href = selectedRole === 'admin' ? '/admin' : '/dashboard';
      }
    } catch (error) {
      showNotification('error', error.message || 'Failed to set role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Choose Your Role</h1>
          <p className="text-dark-400">Select how you want to use ExamPlatform</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Student Role */}
            <button
              type="button"
              onClick={() => setSelectedRole('user')}
              className={`p-8 rounded-xl border-2 transition-all ${
                selectedRole === 'user'
                  ? 'border-primary-500 bg-primary-500/10'
                  : 'border-dark-700 bg-dark-900 hover:border-dark-600'
              }`}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    selectedRole === 'user' ? 'bg-primary-500' : 'bg-dark-800'
                  }`}
                >
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Student</h3>
                  <p className="text-dark-400 text-sm">
                    Take exams, track progress, and earn badges
                  </p>
                </div>
              </div>
            </button>

            {/* Admin Role */}
            <button
              type="button"
              onClick={() => setSelectedRole('admin')}
              className={`p-8 rounded-xl border-2 transition-all ${
                selectedRole === 'admin'
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-dark-700 bg-dark-900 hover:border-dark-600'
              }`}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    selectedRole === 'admin' ? 'bg-purple-500' : 'bg-dark-800'
                  }`}
                >
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Admin</h3>
                  <p className="text-dark-400 text-sm">
                    Create exams, manage users, and view analytics
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Admin Code Input */}
          {selectedRole === 'admin' && (
            <div className="mb-6 animate-fadeIn">
              <label className="block text-white font-medium mb-2">
                Admin Access Code
              </label>
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Enter admin access code"
                className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-purple-500 transition-colors"
                required
              />
              <p className="text-dark-500 text-xs mt-2">
                Contact your organization to get the admin access code
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
              selectedRole === 'admin'
                ? 'bg-purple-600 hover:bg-purple-700'
                : 'bg-primary-600 hover:bg-primary-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? 'Setting up...' : `Continue as ${selectedRole === 'admin' ? 'Admin' : 'Student'}`}
          </button>
        </form>

        <p className="text-center text-dark-500 text-sm mt-6">
          You can change your role later from settings
        </p>
      </div>
    </div>
  );
}
