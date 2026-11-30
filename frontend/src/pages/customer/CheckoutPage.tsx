import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency } from '@/utils/formatters';
import { ArrowLeft, CheckCircle2, QrCode, Banknote } from 'lucide-react';
import { toast } from '@/stores/useToastStore';
import { useOrderStore } from '@/stores/useOrderStore';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, currentTable, clearCart, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QR_TRANSFER'>('QR_TRANSFER');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addOrder } = useOrderStore();

  const handleConfirmOrder = () => {
    setIsSubmitting(true);
    window.setTimeout(() => {
      const order = addOrder(items, currentTable, paymentMethod, orderNote);
      clearCart();
      toast.success('Đã ghi nhận đơn hàng thành công!');
      navigate(`/order/${order.orderCode}`);
    }, 300);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center">
        <p className="text-sm font-semibold text-espresso">Giỏ hàng đang trống</p>
        <Button className="mt-4" onClick={() => navigate('/menu')}>
          Quay lại thực đơn
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso/70 hover:text-espresso"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại giỏ hàng
      </Link>

      <div>
        <h1 className="text-xl font-black text-espresso">Xác nhận đặt món</h1>
        <p className="text-xs text-espresso/60 mt-1">
          Kiểm tra thông tin bàn và phương thức thanh toán trước khi đặt món.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin nhận món</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-cream rounded-xl border border-[#EDE5DA]">
            <div>
              <div className="text-xs text-espresso/60">Vị trí bàn</div>
              <div className="text-sm font-bold text-espresso">
                {currentTable ? `${currentTable.name} (Tầng ${currentTable.floor})` : 'Chưa xác định'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5">
              Lời nhắn cho quầy
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Ít ngọt, không đá..."
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              className="w-full bg-cream border border-[#DDD5CA] rounded-xl text-xs p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Phương thức thanh toán</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          <button
            type="button"
            onClick={() => setPaymentMethod('QR_TRANSFER')}
            className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
              paymentMethod === 'QR_TRANSFER'
                ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#EDE5DA] flex items-center justify-center text-terracotta">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-espresso">Chuyển khoản / QR</div>
                <div className="text-xs text-espresso/60 font-normal">
                  Thanh toán bằng mã QR hoặc ví ngân hàng
                </div>
              </div>
            </div>
            {paymentMethod === 'QR_TRANSFER' && (
              <CheckCircle2 className="w-5 h-5 text-terracotta" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod('CASH')}
            className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
              paymentMethod === 'CASH'
                ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#EDE5DA] flex items-center justify-center text-espresso">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-espresso">Thanh toán tiền mặt</div>
                <div className="text-xs text-espresso/60 font-normal">
                  Thanh toán tại quầy sau khi hoàn tất dùng bữa
                </div>
              </div>
            </div>
            {paymentMethod === 'CASH' && (
              <CheckCircle2 className="w-5 h-5 text-terracotta" />
            )}
          </button>
        </CardContent>
      </Card>

      <Card className="p-5 space-y-3">
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.cartItemId} className="flex justify-between text-xs text-espresso/70">
              <span>{item.menuItem.name} x{item.quantity}</span>
              <span className="font-semibold text-espresso">{formatCurrency(item.totalPrice)}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-[#EDE5DA] flex items-center justify-between">
          <span className="text-sm font-bold text-espresso">Tổng tiền</span>
          <span className="text-xl font-black text-terracotta">{formatCurrency(subtotal)}</span>
        </div>
        <Button
          size="lg"
          className="w-full mt-2"
          onClick={handleConfirmOrder}
          isLoading={isSubmitting}
        >
          Xác nhận đặt món
        </Button>
      </Card>
    </div>
  );
}