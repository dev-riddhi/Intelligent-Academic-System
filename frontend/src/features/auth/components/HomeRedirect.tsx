import { Navigate } from 'react-router-dom';
import { useAuth, getEmployeeHomePath } from '../provider/authContext';
import { tokenStorage } from '@/api/client';

export function HomeRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          width: '100%',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
        }}
      >
        <span className="text-xs font-mono text-zinc-500">Authenticating...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user || !tokenStorage.getAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'student') {
    return <Navigate to="/student/portal" replace />;
  }

  if (user.role === 'employee') {
    return <Navigate to={getEmployeeHomePath(user.employeeType)} replace />;
  }

  return <Navigate to="/admin/dashboard" replace />;
}

export default HomeRedirect;
