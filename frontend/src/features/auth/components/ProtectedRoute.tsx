import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, type EmployeeType, type UserRole, getEmployeeHomePath } from '../provider/authContext';
import { tokenStorage } from '@/api/client';
import HomeRedirect from './HomeRedirect';

export function ProtectedRoute({
  children,
  allowedRoles,
  allowedEmployeeTypes,
}: {
  children: React.ReactElement;
  allowedRoles: Array<UserRole>;
  allowedEmployeeTypes?: Array<EmployeeType>;
}) {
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

  if (!allowedRoles.includes(user.role)) {
    return <HomeRedirect />;
  }

  if (
    allowedEmployeeTypes &&
    user.role === 'employee' &&
    (!user.employeeType || !allowedEmployeeTypes.includes(user.employeeType))
  ) {
    return <Navigate to={getEmployeeHomePath(user.employeeType)} replace />;
  }

  return children;
}

export default ProtectedRoute;
