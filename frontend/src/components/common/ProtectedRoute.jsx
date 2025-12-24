import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { useAuthRole } from '@hooks/useAuthRole';
import Loader from './Loader';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isSignedIn, isLoaded, user } = useUser();
  const { isAdmin, isLoading } = useAuthRole();
  const location = useLocation();

  if (!isLoaded || isLoading) {
    return <Loader fullScreen message="Authenticating..." />;
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has selected a role
  const hasRole = user?.publicMetadata?.role || user?.unsafeMetadata?.role;
  
  // If no role and not on role selection page, redirect to role selection
  if (!hasRole && location.pathname !== '/role-selection') {
    return <Navigate to="/role-selection" replace />;
  }

  // If has role but on role selection page, redirect to appropriate dashboard
  if (hasRole && location.pathname === '/role-selection') {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
