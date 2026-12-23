import { useEffect, useState } from 'react';
import {
  InvoiceResponse,
  listInvoices,
  listOrders,
  OrderResponse,
  processPayment,
} from '@/api/orders';
import { useAuthStore } from '@/stores/useAuthStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/stores/useToastStore';
import { formatCurrency, formatTime } from '@/utils/formatters';
import { Banknote, QrCode, CreditCard, RefreshCw, CheckCircle2, Receipt } from 'lucide-react';
import { PaymentMethod } from '@/types';

const METHODS: { key: PaymentMethod; label: string; icon: any }[] = [
  { key: 'CASH', label: 'Tiền mặt', icon: Banknote },
  { key: 'QR_TRANSFER', label: 'Chuyển khoản / QR', icon: QrCode },
  { key: 'CARD', label: 'Thẻ', icon: CreditCard },
];

export default function CashierPage() {
  const { user } = useAuthStore();
  const [unpaidOrders, setUnpaidOrders] = useState<OrderResponse[]>([]);
  const [invoices, setInvoices] = useState<InvoiceResponse[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [vatRate, setVatRate] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = async () => {
    try {
      const [ordersData, invData] = await Promise.all([
        listOrders({ status: 'PENDING,CONFIRMED,PREPARING,READY,SERVED' }),
        listInvoices(),
      ]);
      const unpaid = ordersData.filter((o) => o.paymentStatus !== 'PAID');
      setUnpaidOrders(unpaid);
      setInvoices(invData);
      if (selectedOrder) {
        const refreshed = unpaid.find((o) => o.id === selectedOrder.id) || null;
        setSelectedOrder(refreshed);
      } else if (unpaid.length > 0) {
        setSelectedOrder(unpaid[0]);
      }
    } catch {
      toast.error('Không thể tải dữ liệu thu ngân');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = window.setInterval(loadData, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCheckout = async () => {
    if (!selectedOrder) return;
    setIsProcessing(true);
    try {
      const inv = await processPayment({
        orderId: selectedOrder.id,
        paymentMethod: method,
        vatRate,
        cashierUserId: user?.id,
      });
      toast.success(`Thanh toán thành công hóa đơn ${inv.invoiceNumber}! Bàn đã được giải phóng.`);
      setSelectedOrder(null);
      await loadData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Thanh toán thất bại');
    } finally {
      setIsProcessing(false);
    }
  };

  const subtotal = selectedOrder?.subtotal || 0;
  const vatAmount = (subtotal * vatRate) / 100;
  const finalTotal = subtotal + vatAmount;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thu ngân & Quyết toán hóa đơn"
        description="Xác nhận thanh toán, xuất hóa đơn, hoàn tất đơn và tự động giải phóng bàn"
        actions={
          <Button variant="outline" size="sm" onClick={loadData} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Làm mới
          </Button>
        }
      />

      {isLoading ? (
        <Card className="p-10 text-center text-sm text-espresso/60">Đang tải dữ liệu thu ngân...</Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Unpaid orders list */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-black text-espresso uppercase tracking-wider">
              Đơn chờ thanh toán ({unpaidOrders.length})
            </h2>
            {unpaidOrders.length === 0 ? (
              <Card className="p-8 text-center text-sm text-espresso/50">
                Hiện không có đơn hàng nào chờ thanh toán.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unpaidOrders.map((order) => {
                  const active = selectedOrder?.id === order.id;
                  return (
                    <Card
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`p-4 cursor-pointer transition-all ${
                        active ? 'border-2 border-terracotta shadow-md bg-terracotta-light/20' : 'hover:border-terracotta/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-[11px] font-bold text-espresso/70">{order.orderCode}</div>
                          <div className="text-base font-black text-espresso mt-0.5">{order.tableName}</div>
                        </div>
                        <StatusBadge status={order.status} size="sm" />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-espresso/60">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} món • {formatTime(order.createdAt)}
                        </span>
                        <span className="text-base font-black text-terracotta">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Checkout panel */}
          <Card className="p-5 space-y-4 sticky top-20">
            <h2 className="text-sm font-black text-espresso uppercase tracking-wider flex items-center gap-2">
              <Receipt className="w-4 h-4 text-terracotta" />
              Chi tiết thanh toán
            </h2>

            {!selectedOrder ? (
              <p className="text-xs text-espresso/50 py-6 text-center">
                Chọn một đơn hàng bên trái để tiến hành thu tiền.
              </p>
            ) : (
              <>
                <div className="bg-cream rounded-xl p-3 border border-[#EDE5DA]">
                  <div className="font-bold text-sm text-espresso">{selectedOrder.tableName}</div>
                  <div className="font-mono text-[11px] text-espresso/60">{selectedOrder.orderCode}</div>
                </div>

                <div className="divide-y divide-[#F2ECE3] max-h-52 overflow-y-auto">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="py-2 flex justify-between text-xs">
                      <span className="text-espresso font-medium">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-bold text-espresso">{formatCurrency(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-espresso">Phương thức thanh toán</div>
                  <div className="grid grid-cols-3 gap-2">
                    {METHODS.map((m) => {
                      const Icon = m.icon;
                      const active = method === m.key;
                      return (
                        <button
                          key={m.key}
                          onClick={() => setMethod(m.key)}
                          className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                            active
                              ? 'border-terracotta bg-terracotta-light text-espresso'
                              : 'border-[#EDE5DA] bg-white text-espresso/60'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-center leading-tight">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-espresso/70">Thuế VAT</span>
                  <div className="flex gap-1.5">
                    {[0, 8].map((r) => (
                      <button
                        key={r}
                        onClick={() => setVatRate(r)}
                        className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                          vatRate === r ? 'bg-espresso text-white border-espresso' : 'bg-white border-[#EDE5DA] text-espresso/70'
                        }`}
                      >
                        {r}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EDE5DA] space-y-1.5 text-xs">
                  <div className="flex justify-between text-espresso/70">
                    <span>Tạm tính</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {vatRate > 0 && (
                    <div className="flex justify-between text-espresso/70">
                      <span>VAT ({vatRate}%)</span>
                      <span>{formatCurrency(vatAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-black text-espresso pt-1">
                    <span>Tổng thu</span>
                    <span className="text-terracotta">{formatCurrency(finalTotal)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  isLoading={isProcessing}
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={handleCheckout}
                >
                  Xác nhận thanh toán & Hoàn tất
                </Button>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Paid invoices history */}
      <div className="space-y-3">
        <h2 className="text-sm font-black text-espresso uppercase tracking-wider">
          Hóa đơn đã thanh toán gần đây ({invoices.length})
        </h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-cream text-espresso/70 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Mã HĐ</th>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Bàn</th>
                  <th className="px-4 py-3">Phương thức</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3 text-right">Tổng tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE3]">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-espresso/50">
                      Chưa có hóa đơn nào.
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-cream/40">
                      <td className="px-4 py-3 font-mono font-bold text-espresso">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3 font-mono text-espresso/70">{inv.orderCode}</td>
                      <td className="px-4 py-3 font-semibold text-espresso">{inv.tableName}</td>
                      <td className="px-4 py-3">{inv.payments?.[0]?.paymentMethod || '-'}</td>
                      <td className="px-4 py-3 text-espresso/60">{formatTime(inv.issuedAt)}</td>
                      <td className="px-4 py-3 text-right font-black text-terracotta">
                        {formatCurrency(inv.totalAmount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
