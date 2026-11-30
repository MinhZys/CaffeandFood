import { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderTree,
  Grid3X3,
  ClipboardList,
  ChefHat,
  Receipt,
  Boxes,
  BarChart3,
  Users,
  Settings,
  Coffee,
  Menu,
  X,
  LogOut,
  ChevronRight,
  CircleUserRound,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from 'motion/react';
import { canRoleAccess } from '@/config/roleAccess';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const navItems: NavItem[] = [
    { to: '/admin/dashboard', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/admin/orders', label: 'Quản lý Đơn hàng', icon: <ClipboardList className="w-4 h-4" /> },
    { to: '/admin/kitchen', label: 'Màn hình Bếp', icon: <ChefHat className="w-4 h-4" /> },
    { to: '/admin/cashier', label: 'Thu ngân & Hóa đơn', icon: <Receipt className="w-4 h-4" /> },
    { to: '/admin/tables', label: 'Quản lý Bàn & QR', icon: <Grid3X3 className="w-4 h-4" /> },
    { to: '/admin/menu', label: 'Món ăn & Đồ uống', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { to: '/admin/categories', label: 'Danh mục món', icon: <FolderTree className="w-4 h-4" /> },
    { to: '/admin/inventory', label: 'Kho nguyên liệu', icon: <Boxes className="w-4 h-4" /> },
    { to: '/admin/reports', label: 'Báo cáo doanh thu', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/admin/users', label: 'Người dùng & Quyền', icon: <Users className="w-4 h-4" /> },
    { to: '/admin/settings', label: 'Cấu hình hệ thống', icon: <Settings className="w-4 h-4" /> },
  ];
  const visibleNavItems = navItems.filter((item) => user && canRoleAccess(user.role, item.to));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col bg-espresso text-cream transition-all duration-300 z-30 select-none border-r border-espresso-dark shrink-0',
          sidebarCollapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-terracotta text-white flex items-center justify-center shrink-0 shadow-md">
              <Coffee className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <span className="font-extrabold text-base tracking-tight text-white">
                  Caffe<span className="text-honey">&</span>Food
                </span>
                <span className="block text-[10px] text-white/50 uppercase tracking-widest font-semibold">
                  Management
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            title={sidebarCollapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
          >
            <ChevronRight className={cn('w-4 h-4 transition-transform', !sidebarCollapsed && 'rotate-180')} />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer',
                  isActive
                    ? 'bg-terracotta text-white shadow-md'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                )
              }
              title={sidebarCollapsed ? item.label : undefined}
            >
              <span className="shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="flex-1 truncate">{item.label}</span>}
            </NavLink>
          ))}
        </div>

        {/* Switch Role Quick Tester & User Profile */}
        <div className="p-3 border-t border-white/10 space-y-3">
          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center justify-between gap-2 p-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full border border-white/20 shrink-0 flex items-center justify-center">
                  <CircleUserRound className="w-5 h-5" />
                </div>
                {!sidebarCollapsed && (
                  <div className="truncate">
                    <div className="text-xs font-bold text-white truncate">{user.fullName}</div>
                    <div className="text-[10px] text-honey font-semibold">{user.role}</div>
                  </div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-white/50 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Backdrop & Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-espresso/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-72 bg-espresso text-cream flex flex-col z-10 shadow-2xl"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-terracotta text-white flex items-center justify-center">
                    <Coffee className="w-5 h-5" />
                  </div>
                  <span className="font-extrabold text-base text-white">Caffe&Food</span>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 text-white/60 hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {visibleNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                        isActive
                          ? 'bg-terracotta text-white shadow-md'
                          : 'text-white/70 hover:bg-white/5 hover:text-white'
                      )
                    }
                  >
                    {item.icon}
                    <span className="flex-1">{item.label}</span>
                  </NavLink>
                ))}
              </div>

              <div className="p-4 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-red-300 hover:text-red-200 bg-red-950/40 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  Đăng xuất
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-[#EDE5DA] px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 text-espresso/70 hover:text-espresso hover:bg-cream rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-espresso/60 font-medium">
              <span>Hệ thống Quản lý</span>
              <span>/</span>
              <span className="text-espresso font-bold capitalize">
                {window.location.pathname.split('/')[2] || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/menu"
              target="_blank"
              className="text-xs font-bold text-terracotta bg-terracotta-light hover:bg-terracotta/20 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <span>Xem Menu Khách</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
