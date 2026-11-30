import { jsx as _jsx } from "react/jsx-runtime";
import { createBrowserRouter, Navigate } from 'react-router-dom';
// Layouts
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { KitchenLayout } from '@/layouts/KitchenLayout';
// Customer Pages
import MenuPage from '@/pages/customer/MenuPage';
import CartPage from '@/pages/customer/CartPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import OrderDetailPage from '@/pages/customer/OrderDetailPage';
// Auth & Error Pages
import LoginPage from '@/pages/auth/LoginPage';
import NotFoundPage from '@/pages/auth/NotFoundPage';
import UnauthorizedPage from '@/pages/auth/UnauthorizedPage';
// Admin Pages
import DashboardPage from '@/pages/admin/DashboardPage';
import OrdersPage from '@/pages/admin/OrdersPage';
import KitchenPage from '@/pages/admin/KitchenPage';
import CashierPage from '@/pages/admin/CashierPage';
import TablesPage from '@/pages/admin/TablesPage';
import MenuManagementPage from '@/pages/admin/MenuPage';
import CategoriesPage from '@/pages/admin/CategoriesPage';
import InventoryPage from '@/pages/admin/InventoryPage';
import ReportsPage from '@/pages/admin/ReportsPage';
import UsersPage from '@/pages/admin/UsersPage';
import SettingsPage from '@/pages/admin/SettingsPage';
import { RoleGuard } from '@/components/RoleGuard';
export const router = createBrowserRouter([
    // Redirect root to customer menu
    {
        path: '/',
        element: _jsx(Navigate, { to: "/menu", replace: true }),
    },
    // Auth & Error Routes
    {
        path: '/login',
        element: _jsx(LoginPage, {}),
    },
    {
        path: '/unauthorized',
        element: _jsx(UnauthorizedPage, {}),
    },
    // Customer Routes (QR Ordering Flow)
    {
        element: _jsx(CustomerLayout, {}),
        children: [
            { path: '/menu', element: _jsx(MenuPage, {}) },
            { path: '/menu/:token', element: _jsx(MenuPage, {}) },
            { path: '/cart', element: _jsx(CartPage, {}) },
            { path: '/checkout', element: _jsx(CheckoutPage, {}) },
            { path: '/order/:orderCode', element: _jsx(OrderDetailPage, {}) },
        ],
    },
    // Kitchen Standalone Display (KDS)
    {
        path: '/kitchen',
        element: (_jsx(RoleGuard, { allowedRoles: ['ADMIN', 'MANAGER', 'KITCHEN'], children: _jsx(KitchenLayout, {}) })),
        children: [{ index: true, element: _jsx(KitchenPage, {}) }],
    },
    // Admin & Management Portal
    {
        path: '/admin',
        element: (_jsx(RoleGuard, { children: _jsx(AdminLayout, {}) })),
        children: [
            { index: true, element: _jsx(Navigate, { to: "/admin/dashboard", replace: true }) },
            { path: 'dashboard', element: _jsx(DashboardPage, {}) },
            { path: 'orders', element: _jsx(OrdersPage, {}) },
            { path: 'kitchen', element: _jsx(KitchenPage, {}) },
            { path: 'cashier', element: _jsx(CashierPage, {}) },
            { path: 'tables', element: _jsx(TablesPage, {}) },
            { path: 'menu', element: _jsx(MenuManagementPage, {}) },
            { path: 'categories', element: _jsx(CategoriesPage, {}) },
            { path: 'inventory', element: _jsx(InventoryPage, {}) },
            { path: 'reports', element: _jsx(ReportsPage, {}) },
            { path: 'users', element: _jsx(UsersPage, {}) },
            { path: 'settings', element: _jsx(SettingsPage, {}) },
        ],
    },
    // 404 Fallback
    {
        path: '*',
        element: _jsx(NotFoundPage, {}),
    },
]);
