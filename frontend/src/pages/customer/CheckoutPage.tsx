import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { createOrder, listTables, TableResponse } from '@/api/orders';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency } from '@/utils/formatters';
import { ArrowLeft, CheckCircle2, QrCode, Banknote } from 'lucide-react';
import { toast } from '@/stores/useToastStore';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, currentTable, tableToken, setTable, clearCart, getSubtotal } = useCartStore();
  const { user } = useAuthStore();
  const subtotal = getSubtotal();

  const [tables, setTables] = useState<TableResponse[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<number | undefined>(currentTable?.id);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QR_TRANSFER'>('QR_TRANSFER');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    listTables()
      .then((data) => {
        setTables(data);
        if (currentTable?.id) {
          setSelectedTableId(currentTable.id);
        } else if (tableToken) {
          const matched = data.find((t) => t.qrToken === tableToken);
          if (matched) {
            setSelectedTableId(matched.id);
            setTable({ ...matched, status: matched.status === 'OUT_OF_SERVICE' ? 'RESERVED' : matched.status });
          }
        } else if (data.length > 0) {
          const firstAvail = data.find((t) => t.status === 'AVAILABLE') || data[0];
          setSelectedTableId(firstAvail.id);
        }
      })
      .catch(() => {
        toast.error('Không thể tải danh sách bàn từ hệ thống');
      });
  }, [currentTable?.id, tableToken]);

  const handleConfirmOrder = async () => {
    if (!selectedTableId && !tableToken) {
      toast.error('Vui lòng chọn bàn trước khi đặt món');
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await createOrder({
        tableId: selectedTableId,
        tableToken: tableToken || undefined,
        createdByUserId: user?.id,
        note: orderNote.trim() || undefined,
        items: items.map((item) => {
          const options: { groupName: string; optionName: string; priceDelta: number }[] = [];
          if (item.selectedSize) {
            options.push({
              groupName: 'Size',
              optionName: item.selectedSize.name,
              priceDelta: item.selectedSize.priceDelta || 0,
            });
          }
          if (item.selectedToppings && item.selectedToppings.length > 0) {
            item.selectedToppings.forEach((t) => {
              options.push({
                groupName: 'Topping',
                optionName: t.name,
                priceDelta: t.priceDelta || 0,
              });
            });
          }
          return {
            productId: item.menuItem.id,
            productName: item.menuItem.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            note: item.note || undefined,
            options,
          };
        }),
      });

      const chosen = tables.find((t) => t.id === created.tableId);
      if (chosen) {
        setTable({
          ...chosen,
          status: 'OCCUPIED',
          currentOrderId: created.id,
          currentOrderTotal: created.totalAmount,
        });
      }

      clearCart();
      toast.success(`Đã gửi đơn hàng ${created.orderCode} tới quầy nhân viên!`);
      navigate(`/order/${created.orderCode}`);
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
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
          Đơn hàng sẽ được gửi trực tiếp tới quầy nhân viên để xác nhận và chuyển vào bếp.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin nhận món</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5">
              Chọn bàn phục vụ
            </label>
            <select
              value={selectedTableId ?? ''}
              onChange={(e) => {
                const id = Number(e.target.value);
                setSelectedTableId(id);
                const t = tables.find((x) => x.id === id);
                if (t) {
                  setTable({ ...t, status: t.status === 'OUT_OF_SERVICE' ? 'RESERVED' : t.status });
                }
              }}
              className="w-full bg-cream border border-[#DDD5CA] rounded-xl text-sm font-semibold p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
            >
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — Tầng {t.floor} ({t.capacity} chỗ){t.status === 'OCCUPIED' ? ' • Đang có khách' : ' • Trống'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5">
              Lời nhắn cho quầy / bếp
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Ít ngọt, không đá, mang ra cùng lúc..."
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              className="w-full bg-cream border border-[#DDD5CA] rounded-xl text-xs p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Phương thức thanh toán dự kiến</CardTitle>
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
                  Thanh toán bằng mã QR tại quầy thu ngân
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
          Gửi đơn đặt món
        </Button>
      </Card>
    </div>
  );
}
