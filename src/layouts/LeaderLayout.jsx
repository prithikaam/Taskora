import React from 'react';
import { Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { ROLES, ROLE_HOME_PATHS } from '../utils/permissions';

export function LeaderLayout() {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user.role !== ROLES.LEADER) {
    return <Navigate to={ROLE_HOME_PATHS[user.role] || '/login'} replace />;
  }
  return <AppShell />;
}
