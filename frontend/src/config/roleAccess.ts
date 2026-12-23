import { UserRole } from '@/types';

export const roleLandingPages: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  MANAGER: '/admin/dashboard',
  STAFF: '/admin/orders',
  KITCHEN: '/kitchen',
  CASHIER: '/admin/cashier',
  CUSTOMER: '/menu',
};

export function getRoleLandingPage(role: UserRole): string {
  return roleLandingPages[role] || '/menu';
}

export const roleAllowedPaths: Record<UserRole, string[]> = {
  ADMIN: ['*'],
  MANAGER: [
    '/admin/dashboard',
    '/admin/orders',
    '/admin/kitchen',
    '/kitchen',
    '/admin/cashier',
    '/admin/tables',
    '/admin/menu',
    '/admin/categories',
    '/admin/inventory',
    '/admin/reports',
  ],
  STAFF: ['/admin/dashboard', '/admin/orders', '/admin/tables'],
  KITCHEN: ['/kitchen', '/admin/kitchen'],
  CASHIER: ['/admin/dashboard', '/admin/cashier', '/admin/orders'],
  CUSTOMER: [],
};

export function canRoleAccess(role: UserRole | undefined, pathname: string): boolean {
  if (!role) return false;
  if (pathname === '/admin' || pathname === '/kitchen') {
    return role !== undefined;
  }
  const allowed = roleAllowedPaths[role];
  return allowed.includes('*') || allowed.some((path) =>
    pathname === path || pathname.startsWith(`${path}/`)
  );
}
