import { useUser } from '@clerk/clerk-react';

export const useAuthRole = () => {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return { role: null, isLoading: true, isAdmin: false, isUser: false };
  }

  if (!user) {
    return { role: null, isLoading: false, isAdmin: false, isUser: false };
  }

  // Check both publicMetadata and unsafeMetadata for role
  const role = user.publicMetadata?.role || user.unsafeMetadata?.role || 'user';

  return {
    role,
    isLoading: false,
    isAdmin: role === 'admin',
    isUser: role === 'user',
  };
};
