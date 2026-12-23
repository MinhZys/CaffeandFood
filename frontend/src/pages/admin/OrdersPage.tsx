import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listOrders, OrderResponse, updateOrderStatus } from '@/api/orders';
import { useAuthStore } from '@/stores/useAuthStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/stores/useToastStore';
import { formatCurrency, formatTime } from '@/utils/formatters';
import { RefreshCw, Send, Utensils, XCircle, Receipt, Clock } from 'lucide-react';
import { OrderStatus } from '@/types';

const STATUS_TABS: { key: 'ALL' | OrderStatus; label: string }[] = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ tiếp nhận' },
  { key: 'CONFIRMED', label: 'Đã chuyển bếp' },
  { key: 'PREPARING', label: 'Đang làm' },
  { key: 'READY', label: 'Sẵn sàng bưng' },
  { key: 'SERVED', label: 'Đã phục vụ' },
  { key: 'COMPLETED', label: 'Hoàn tất' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [selectedTab, setSelectedTab] = useState<'ALL' | OrderStatus>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadOrders = async () => {
    try {
      const data = await listOrders();
      setOrders(data);
    } catch {
      toast.error('Không thể tải danh sách đơn hàng');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const timer = window.setInterval(loadOrders, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    if (selectedTab === 'ALL') return orders;
    return orders.filter((o) => o.status === selectedTab);
  }, [orders, selectedTab]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length };
    orders.forEach((o) => {
      map[o.status] = (map[o.status] || 0) + 1;
    });
    return map;
  }, [orders]);

  const handleChangeStatus = async (order: OrderResponse, nextStatus: OrderStatus, note?: string) => {
    setBusyId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, nextStatus, user?.id, note);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      toast.success(`Đơn ${order.orderCode} → ${note || nextStatus}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý Đơn hàng"
        description="Tiếp nhận đơn từ khách, chuyển vào bếp, xác nhận đã phục vụ và hoàn tất quy trình"
        actions={
          <Button variant="outline" size="sm" onClick={loadOrders} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Làm mới
          </Button>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const active = selectedTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                active
                  ? 'bg-espresso text-honey border-espresso shadow-sm'
                  : 'bg-white text-espresso/70 border-[#EDE5DA] hover:bg-cream'
              }`}
            >
              {tab.label}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-cream text-espresso/60'}`}>
                {counts[tab.key] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <Card className="p-10 text-center text-sm text-espresso/60">Đang tải danh sách đơn hàng...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-espresso/60">Chưa có đơn hàng nào ở trạng thái này.</Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((order) => (
            <Card key={order.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-espresso bg-cream px-2 py-0.5 rounded-md border border-[#EDE5DA]">
                        {order.orderCode}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                      {order.paymentStatus === 'PAID' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          Đã thanh toán
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-black text-espresso mt-1.5">
                      {order.tableName} (Tầng {order.floor})
                    </h3>
                    <p className="text-xs text-espresso/50 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-terracotta">
                      {formatCurrency(order.totalAmount)}
                    </div>
                    <div className="text-[11px] text-espresso/50">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} món
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-cream/60 rounded-xl p-3 border border-[#EDE5DA] space-y-1.5">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between text-xs">
                      <div>
                        <span className="font-bold text-espresso">
                          {item.quantity}x {item.name}
                        </span>
                        {(item.sizeName || (item.toppings && item.toppings.length > 0)) && (
                          <span className="text-espresso/60 ml-1">
                            ({[item.sizeName, ...(item.toppings || [])].filter(Boolean).join(', ')})
                          </span>
                        )}
                        {item.note && (
                          <p className="text-[11px] italic text-terracotta">Ghi chú: {item.note}</p>
                        )}
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-[#EDE5DA] text-espresso/70">
                        {item.preparationStatus}
                      </span>
                    </div>
                  ))}
                  {order.note && (
                    <p className="text-xs text-espresso/70 pt-1.5 border-t border-[#EDE5DA] italic">
                      Lời nhắn khách: "{order.note}"
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#F2ECE3]">
                {order.status === 'PENDING' && (
                  <>
                    <Button
                      size="sm"
                      isLoading={busyId === order.id}
                      leftIcon={<Send className="w-3.5 h-3.5" />}
                      onClick={() => handleChangeStatus(order, 'CONFIRMED', 'Nhân viên đã tiếp nhận & chuyển vào bếp')}
                    >
                      Tiếp nhận & Chuyển bếp
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      isLoading={busyId === order.id}
                      leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      onClick={() => handleChangeStatus(order, 'CANCELLED', 'Nhân viên hủy đơn hàng')}
                    >
                      Hủy đơn
                    </Button>
                  </>
                )}

                {order.status === 'READY' && (
                  <Button
                    size="sm"
                    isLoading={busyId === order.id}
                    leftIcon={<Utensils className="w-3.5 h-3.5" />}
                    onClick={() => handleChangeStatus(order, 'SERVED', 'Đã mang món ra phục vụ tại bàn')}
                  >
                    Xác nhận đã phục vụ
                  </Button>
                )}

                {['SERVED', 'READY', 'PREPARING', 'CONFIRMED'].includes(order.status) && order.paymentStatus !== 'PAID' && (
                  <Link to="/admin/cashier">
                    <Button size="sm" variant="outline" leftIcon={<Receipt className="w-3.5 h-3.5" />}>
                      Thu ngân / Thanh toán
                    </Button>
                  </Link>
                )}

                <Link to={`/order/${order.orderCode}`} target="_blank" className="ml-auto text-xs font-bold text-espresso/60 hover:text-terracotta">
                  Xem theo dõi →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
