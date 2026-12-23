import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, ShoppingBag, Utensils, ClipboardList, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatCurrency } from '@/utils/formatters';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from '@/stores/useToastStore';

export function CustomerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentTable, getTotalItemsCount, getSubtotal } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const totalItems = getTotalItemsCount();
  const subtotal = getSubtotal();

  const isCartPage = location.pathname.includes('/cart');
  const isCheckoutPage = location.pathname.includes('/checkout');
  const isOrdersPage = location.pathname.includes('/orders') || location.pathname.includes('/order/');

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
    navigate('/menu');
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col pb-20 md:pb-6">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#EDE5DA] shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/menu" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-espresso text-honey flex items-center justify-center shadow-md">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-base md:text-lg tracking-tight text-espresso flex items-center gap-1.5">
                Caffe<span className="text-terracotta">&</span>Food
              </div>
              <p className="text-[10px] text-espresso/60 uppercase tracking-widest font-semibold">
                Caffe & Food
              </p>
            </div>
          </Link>

          {/* Table Badge & Auth Actions */}
          <div className="flex items-center gap-2">
            {currentTable && (
              <div className="hidden sm:flex items-center gap-1.5 bg-cream px-3 py-1.5 rounded-full border border-[#DDD5CA]">
                <span className="w-2 h-2 rounded-full bg-sage animate-pulse" />
                <span className="text-xs font-bold text-espresso">
                  {currentTable.name}
                </span>
              </div>
            )}

            <Link
              to="/orders"
              className={`hidden md:inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                isOrdersPage
                  ? 'bg-terracotta-light border-terracotta text-terracotta'
                  : 'bg-cream border-[#EDE5DA] text-espresso/80 hover:text-espresso'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Đơn của tôi
            </Link>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                {user.role !== 'CUSTOMER' && (
                  <Link
                    to={user.role === 'KITCHEN' ? '/kitchen' : '/admin/orders'}
                    className="hidden sm:inline-flex items-center text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-espresso text-honey hover:opacity-90"
                  >
                    Quản trị
                  </Link>
                )}
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cream border border-[#EDE5DA] text-xs font-bold text-espresso">
                  <UserIcon className="w-3.5 h-3.5 text-terracotta" />
                  <span className="max-w-[100px] truncate">{user.fullName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="p-2 rounded-xl border border-[#EDE5DA] text-espresso/70 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border border-[#EDE5DA] text-espresso hover:bg-cream transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-xl bg-terracotta text-white hover:opacity-90 transition-opacity"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 md:py-6">
        <Outlet />
      </main>

      {/* Floating Cart Button for Mobile (Chỉ hiện khi có món và không ở trang Cart/Checkout) */}
      <AnimatePresence>
        {totalItems > 0 && !isCartPage && !isCheckoutPage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-20 md:bottom-6 left-4 right-4 max-w-lg mx-auto z-40 pointer-events-none"
          >
            <Link
              to="/cart"
              className="pointer-events-auto flex items-center justify-between bg-espresso text-white p-3.5 px-5 rounded-2xl shadow-xl hover:bg-espresso-light transition-all border border-honey/20 active:scale-98"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-terracotta flex items-center justify-center text-white">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 bg-honey text-espresso text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-espresso">
                    {totalItems}
                  </span>
                </div>
                <div>
                  <div className="text-xs text-white/70 font-medium">Giỏ hàng của bạn</div>
                  <div className="text-sm font-bold text-honey">{formatCurrency(subtotal)}</div>
                </div>
              </div>
              <span className="text-xs font-bold bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl transition-colors">
                Xem giỏ hàng →
              </span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EDE5DA] px-6 py-2 flex items-center justify-around">
        <Link
          to="/menu"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
            !isCartPage ? 'text-terracotta font-bold' : 'text-espresso/50 hover:text-espresso'
          }`}
        >
          <Utensils className="w-5 h-5" />
          <span>Thực đơn</span>
        </Link>
        <Link
          to="/cart"
          className={`flex flex-col items-center gap-1 text-[11px] font-medium relative transition-colors ${
            isCartPage ? 'text-terracotta font-bold' : 'text-espresso/50 hover:text-espresso'
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Giỏ hàng</span>
          {totalItems > 0 && (
            <span className="absolute -top-1 right-2 bg-terracotta text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </nav>
    </div>
  );
}
