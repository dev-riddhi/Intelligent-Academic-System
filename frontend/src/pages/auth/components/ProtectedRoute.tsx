import { LoadingState } from '@/components/common';
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../provider/authContext';
import { tokenStorage } from '@/api/client';
import HomeRedirect from './HomeRedirect';

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactElement;
  allowedRoles: Array<'student' | 'employee' | 'admin'>;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState fullPage message="Authenticating..." />;
  }

  if (!isAuthenticated || !user || !tokenStorage.getAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <HomeRedirect />;
  }

  return children;
}

export default ProtectedRoute;
