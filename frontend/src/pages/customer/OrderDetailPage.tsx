import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderDetail, OrderResponse } from '@/api/orders';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatTime } from '@/utils/formatters';
import { ArrowLeft, Clock, CheckCircle2, ChefHat, Bell, Utensils, Receipt, RefreshCw, XCircle } from 'lucide-react';
import { OrderStatus } from '@/types';

const FLOW_STEPS: { key: OrderStatus; label: string; icon: any }[] = [
  { key: 'PENDING', label: 'Chờ xác nhận', icon: Clock },
  { key: 'CONFIRMED', label: 'Chuyển bếp', icon: CheckCircle2 },
  { key: 'PREPARING', label: 'Đang làm', icon: ChefHat },
  { key: 'READY', label: 'Sẵn sàng', icon: Bell },
  { key: 'SERVED', label: 'Đã phục vụ', icon: Utensils },
  { key: 'COMPLETED', label: 'Hoàn tất', icon: Receipt },
];

const PREP_LABELS: Record<string, string> = {
  PENDING: 'Chờ làm',
  PREPARING: 'Đang làm',
  READY: 'Xong',
  SERVED: 'Đã bưng',
  CANCELLED: 'Đã hủy',
};

export default function OrderDetailPage() {
  const { orderCode } = useParams<{ orderCode: string }>();
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrder = async () => {
    if (!orderCode) return;
    try {
      const data = await getOrderDetail(orderCode);
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchOrder();
    const timer = window.setInterval(fetchOrder, 5000);
    return () => window.clearInterval(timer);
  }, [orderCode]);

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center text-sm text-espresso/60">
        Đang tải trạng thái đơn hàng...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto">
        <EmptyState
          title="Không tìm thấy đơn hàng"
          description="Mã đơn hàng không tồn tại trên hệ thống."
          actionLabel="Quay lại thực đơn"
          onAction={() => undefined}
        />
        <Link to="/menu" className="block mt-4">
          <Button variant="outline" className="w-full" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Quay lại thực đơn
          </Button>
        </Link>
      </div>
    );
  }

  const currentIndex = FLOW_STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="space-y-5 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso/70 hover:text-espresso"
        >
          <ArrowLeft className="w-4 h-4" />
          Danh sách đơn hàng
        </Link>
        <Button variant="outline" size="sm" onClick={fetchOrder} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Cập nhật
        </Button>
      </div>

      <Card className="text-center p-6">
        <div className="inline-block mb-3">
          <StatusBadge status={order.status} size="md" />
        </div>
        <h2 className="text-xl font-black text-espresso">{order.tableName}</h2>
        <p className="text-xs text-espresso/60 mt-1 font-mono">Mã đơn: {order.orderCode}</p>
        <p className="text-xs text-espresso/50 mt-2 flex items-center justify-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {formatTime(order.createdAt)} • {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
        </p>

        {/* Live Progress Timeline */}
        {isCancelled ? (
          <div className="mt-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-center gap-2">
            <XCircle className="w-4 h-4" />
            Đơn hàng đã bị hủy
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-6 gap-1">
            {FLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = idx <= currentIndex;
              const active = idx === currentIndex;
              return (
                <div key={step.key} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                      active
                        ? 'bg-terracotta border-terracotta text-white scale-110 shadow-md'
                        : done
                        ? 'bg-sage/20 border-sage text-sage'
                        : 'bg-cream border-[#E5DDD0] text-espresso/30'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-[10px] leading-tight text-center font-bold ${
                      done ? 'text-espresso' : 'text-espresso/40'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chi tiết các món đã gọi</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-[#F2ECE3]">
          {order.items.map((item) => (
            <div key={item.id} className="py-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-espresso flex items-center gap-2 flex-wrap">
                  <span>{item.name}</span>
                  <span className="text-xs text-terracotta bg-terracotta-light px-2 py-0.5 rounded-md">
                    x{item.quantity}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cream border border-[#EDE5DA] text-espresso/70">
                    {PREP_LABELS[item.preparationStatus] || item.preparationStatus}
                  </span>
                </div>
                {(item.sizeName || (item.toppings && item.toppings.length > 0)) && (
                  <p className="text-xs text-espresso/60 mt-0.5">
                    {[item.sizeName, ...(item.toppings || [])].filter(Boolean).join(' • ')}
                  </p>
                )}
                {item.note && (
                  <p className="text-xs text-espresso/50 italic mt-0.5">"{item.note}"</p>
                )}
              </div>
              <div className="text-sm font-extrabold text-espresso whitespace-nowrap">
                {formatCurrency(item.totalPrice)}
              </div>
            </div>
          ))}

          <div className="pt-4 space-y-2">
            {order.note && (
              <div className="flex justify-between text-xs text-espresso/60">
                <span>Ghi chú đơn</span>
                <span className="font-medium text-espresso">{order.note}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-espresso pt-2 border-t border-[#EDE5DA]">
              <span>Tổng thanh toán</span>
              <span className="text-terracotta text-base">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {order.history && order.history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử xử lý đơn</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {order.history.map((h) => (
              <div key={h.id} className="flex items-start justify-between text-xs border-l-2 border-terracotta/40 pl-3">
                <div>
                  <span className="font-bold text-espresso">{h.note || h.newStatus}</span>
                </div>
                <span className="text-espresso/50 whitespace-nowrap ml-2">{formatTime(h.changedAt)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Link to="/menu">
        <Button variant="primary" className="w-full">
          Gọi thêm món
        </Button>
      </Link>
    </div>
  );
}
