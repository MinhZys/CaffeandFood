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
import MyOrdersPage from '@/pages/customer/MyOrdersPage';

// Auth & Error Pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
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
    element: <Navigate to="/menu" replace />,
  },

  // Auth & Error Routes
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },

  // Customer Routes (QR Ordering Flow)
  {
    element: <CustomerLayout />,
    children: [
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:token', element: <MenuPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/orders', element: <MyOrdersPage /> },
      { path: '/order/:orderCode', element: <OrderDetailPage /> },
    ],
  },

  // Kitchen Standalone Display (KDS)
  {
    path: '/kitchen',
    element: (
      <RoleGuard allowedRoles={['ADMIN', 'MANAGER', 'KITCHEN']}>
        <KitchenLayout />
      </RoleGuard>
    ),
    children: [{ index: true, element: <KitchenPage /> }],
  },

  // Admin & Management Portal
  {
    path: '/admin',
    element: (
      <RoleGuard>
        <AdminLayout />
      </RoleGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'kitchen', element: <KitchenPage /> },
      { path: 'cashier', element: <CashierPage /> },
      { path: 'tables', element: <TablesPage /> },
      { path: 'menu', element: <MenuManagementPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },

  // 404 Fallback
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
