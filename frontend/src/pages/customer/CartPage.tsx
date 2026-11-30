import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency } from '@/utils/formatters';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, currentTable, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  if (items.length === 0) {
    return (
      <div className="py-12">
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8" />}
          title="Giỏ hàng của bạn đang trống"
          description="Hãy chọn những món đồ uống và món ăn thơm ngon từ thực đơn nhé!"
          actionLabel="Khám phá thực đơn ngay"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso/70 hover:text-espresso"
        >
          <ArrowLeft className="w-4 h-4" />
          Tiếp tục chọn món
        </Link>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
        >
          Xóa toàn bộ
        </button>
      </div>

      {/* Table Context Card */}
      {currentTable && (
        <Card className="bg-[#FAF6F0] border-terracotta/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-terracotta uppercase tracking-wider">
                Vị trí phục vụ
              </span>
              <div className="text-sm font-bold text-espresso mt-0.5">
                {currentTable.name} — Tầng {currentTable.floor}
              </div>
            </div>
            <span className="text-xs font-medium text-espresso/60">Quét mã QR tại bàn</span>
          </CardContent>
        </Card>
      )}

      {/* Cart Items List */}
      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.cartItemId}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl border border-[#EDE5DA] p-4 flex gap-3.5 shadow-xs"
            >
              <img
                src={item.menuItem.imageUrl}
                alt={item.menuItem.name}
                className="w-18 h-18 rounded-xl object-cover bg-cream shrink-0"
              />

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-espresso truncate">
                      {item.menuItem.name}
                    </h4>
                    <button
                      onClick={() => removeItem(item.cartItemId)}
                      className="text-espresso/30 hover:text-red-500 p-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {item.selectedSize && (
                    <p className="text-[11px] text-terracotta font-semibold mt-0.5">
                      {item.selectedSize.name}
                    </p>
                  )}

                  {item.selectedToppings && item.selectedToppings.length > 0 && (
                    <p className="text-[11px] text-espresso/60 mt-0.5">
                      Topping: {item.selectedToppings.map((t) => t.name).join(', ')}
                    </p>
                  )}

                  {item.note && (
                    <p className="text-[11px] text-espresso/50 italic mt-0.5">
                      Ghi chú: "{item.note}"
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 mt-2 border-t border-[#F5EFE6]">
                  <span className="font-bold text-sm text-espresso">
                    {formatCurrency(item.totalPrice)}
                  </span>

                  <div className="flex items-center border border-[#DDD5CA] rounded-xl bg-cream p-0.5">
                    <button
                      onClick={() => updateQuantity(item.cartItemId, -1)}
                      className="w-6 h-6 rounded-lg bg-white text-espresso flex items-center justify-center text-xs font-bold shadow-xs hover:bg-cream"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-bold text-espresso">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, 1)}
                      className="w-6 h-6 rounded-lg bg-white text-espresso flex items-center justify-center text-xs font-bold shadow-xs hover:bg-cream"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Summary Card & Proceed */}
      <Card className="p-5 space-y-3 bg-white">
        <div className="flex items-center justify-between text-xs text-espresso/70">
          <span>Tạm tính ({items.length} món)</span>
          <span className="font-semibold text-espresso">{formatCurrency(subtotal)}</span>
        </div>
        <div className="pt-3 border-t border-[#EDE5DA] flex items-center justify-between">
          <div>
            <div className="text-xs text-espresso/60 font-medium">Tạm tính</div>
            <div className="text-lg font-extrabold text-terracotta">{formatCurrency(subtotal)}</div>
          </div>
          <Button
            size="lg"
            onClick={() => navigate('/checkout')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Tiến hành gọi món
          </Button>
        </div>
      </Card>
    </div>
  );
}
