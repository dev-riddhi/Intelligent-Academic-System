import React from 'react';
import { useAuth } from '../provider/authContext';
import { tokenStorage } from '@/api/client';
import HomeRedirect from './HomeRedirect';

export function PublicAuthRoute({ children }: { children: React.ReactElement }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated && user && tokenStorage.getAccessToken()) {
    return <HomeRedirect />;
  }

  return children;
}

export default PublicAuthRoute;
