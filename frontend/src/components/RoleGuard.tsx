import { Navigate, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { UserRole } from '@/types';
import { canRoleAccess } from '@/config/roleAccess';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const allowedByRole = allowedRoles
    ? allowedRoles.includes(user.role)
    : canRoleAccess(user.role, location.pathname);

  if (!allowedByRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

