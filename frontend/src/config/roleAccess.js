export const roleLandingPages = {
    ADMIN: '/admin/dashboard',
    MANAGER: '/admin/dashboard',
    STAFF: '/admin/orders',
    KITCHEN: '/kitchen',
    CASHIER: '/admin/cashier',
};
export function getRoleLandingPage(role) {
    return roleLandingPages[role];
}
export const roleAllowedPaths = {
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
};
export function canRoleAccess(role, pathname) {
    if (!role)
        return false;
    if (pathname === '/admin' || pathname === '/kitchen') {
        return role !== undefined;
    }
    const allowed = roleAllowedPaths[role];
    return allowed.includes('*') || allowed.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
