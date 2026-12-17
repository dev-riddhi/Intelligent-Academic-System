import { LoadingState } from '@/components/common';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../provider/authContext';
import { tokenStorage } from '@/api/client';

export function HomeRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState fullPage message="Authenticating..." />;
  }

  if (!isAuthenticated || !user || !tokenStorage.getAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'student') {
    return <Navigate to="/student/portal" replace />;
  }

  if (user.role === 'employee') {
    return <Navigate to="/employee/dashboard" replace />;
  }

  return <Navigate to="/admin/dashboard" replace />;
}

export default HomeRedirect;
