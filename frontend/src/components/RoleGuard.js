import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { canRoleAccess } from '@/config/roleAccess';
export function RoleGuard({ children, allowedRoles }) {
    const location = useLocation();
    const { user, isAuthenticated } = useAuthStore();
    if (!isAuthenticated || !user) {
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location.pathname } });
    }
    const allowedByRole = allowedRoles
        ? allowedRoles.includes(user.role)
        : canRoleAccess(user.role, location.pathname);
    if (!allowedByRole) {
        return _jsx(Navigate, { to: "/unauthorized", replace: true });
    }
    return _jsx(_Fragment, { children: children });
}
