import { useEffect, useState } from 'react';
import {
  getKitchenOrders,
  OrderResponse,
  updateOrderItemStatus,
  updateOrderStatus,
} from '@/api/orders';
import { useAuthStore } from '@/stores/useAuthStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from '@/stores/useToastStore';
import { formatTime } from '@/utils/formatters';
import { ChefHat, CheckCircle2, Flame, RefreshCw, Bell } from 'lucide-react';

export default function KitchenPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      const data = await getKitchenOrders();
      setOrders(data);
    } catch {
      toast.error('Không thể tải danh sách đơn bếp');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const timer = window.setInterval(loadOrders, 4000);
    return () => window.clearInterval(timer);
  }, []);

  const handleOrderAction = async (order: OrderResponse, next: 'PREPARING' | 'READY', msg: string) => {
    setBusyKey(`o-${order.id}`);
    try {
      await updateOrderStatus(order.id, next, user?.id, msg);
      toast.success(`${order.orderCode}: ${msg}`);
      await loadOrders();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Lỗi cập nhật trạng thái');
    } finally {
      setBusyKey(null);
    }
  };

  const handleItemAction = async (
    orderId: number,
    itemId: number,
    next: 'PREPARING' | 'READY'
  ) => {
    setBusyKey(`i-${itemId}`);
    try {
      await updateOrderItemStatus(orderId, itemId, next, user?.id);
      await loadOrders();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Lỗi cập nhật món');
    } finally {
      setBusyKey(null);
    }
  };

  const waiting = orders.filter((o) => o.status === 'CONFIRMED');
  const preparing = orders.filter((o) => o.status === 'PREPARING');
  const ready = orders.filter((o) => o.status === 'READY');

  const renderColumn = (
    title: string,
    icon: React.ReactNode,
    badgeClass: string,
    list: OrderResponse[],
    columnType: 'WAITING' | 'PREPARING' | 'READY'
  ) => (
    <div className="space-y-3">
      <div className={`flex items-center justify-between px-4 py-2.5 rounded-2xl border ${badgeClass}`}>
        <div className="flex items-center gap-2 font-black text-sm">
          {icon}
          {title}
        </div>
        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/70">{list.length}</span>
      </div>

      {list.length === 0 ? (
        <Card className="p-6 text-center text-xs text-espresso/50">Không có đơn hàng nào</Card>
      ) : (
        list.map((order) => (
          <Card key={order.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-base font-black text-espresso">{order.tableName}</div>
                <div className="font-mono text-[11px] text-espresso/60">
                  {order.orderCode} • {formatTime(order.createdAt)}
                </div>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-cream border border-[#EDE5DA]">
                {order.items.reduce((s, i) => s + i.quantity, 0)} món
              </span>
            </div>

            <div className="space-y-2 border-t border-[#F2ECE3] pt-2.5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-2 bg-cream/60 p-2.5 rounded-xl">
                  <div className="text-xs">
                    <div className="font-bold text-espresso">
                      {item.quantity}x {item.name}
                    </div>
                    {(item.sizeName || (item.toppings && item.toppings.length > 0)) && (
                      <div className="text-[11px] text-espresso/60">
                        {[item.sizeName, ...(item.toppings || [])].filter(Boolean).join(', ')}
                      </div>
                    )}
                    {item.note && (
                      <div className="text-[11px] italic text-terracotta font-semibold">"{item.note}"</div>
                    )}
                  </div>

                  {columnType !== 'READY' && item.preparationStatus !== 'READY' && (
                    <button
                      disabled={busyKey === `i-${item.id}`}
                      onClick={() =>
                        handleItemAction(
                          order.id,
                          item.id,
                          item.preparationStatus === 'PENDING' ? 'PREPARING' : 'READY'
                        )
                      }
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg border cursor-pointer shrink-0 ${
                        item.preparationStatus === 'PENDING'
                          ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {item.preparationStatus === 'PENDING' ? 'Làm món' : 'Xong'}
                    </button>
                  )}
                  {item.preparationStatus === 'READY' && (
                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                      ✓ Xong
                    </span>
                  )}
                </div>
              ))}
              {order.note && (
                <p className="text-xs font-semibold text-terracotta bg-terracotta-light/60 px-2.5 py-1.5 rounded-lg">
                  Lưu ý: {order.note}
                </p>
              )}
            </div>

            {columnType === 'WAITING' && (
              <Button
                className="w-full"
                size="sm"
                isLoading={busyKey === `o-${order.id}`}
                leftIcon={<Flame className="w-4 h-4" />}
                onClick={() => handleOrderAction(order, 'PREPARING', 'Bếp bắt đầu pha chế / chế biến')}
              >
                Bắt đầu làm cả đơn
              </Button>
            )}

            {columnType === 'PREPARING' && (
              <Button
                className="w-full"
                size="sm"
                isLoading={busyKey === `o-${order.id}`}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => handleOrderAction(order, 'READY', 'Món đã xong, báo nhân viên bưng ra bàn')}
              >
                Hoàn thành — Báo nhân viên bưng
              </Button>
            )}

            {columnType === 'READY' && (
              <div className="text-center text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2">
                Đã báo phục vụ đến lấy món
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Màn hình Bếp & Pha chế (KDS)"
        description="Tự động nhận đơn đã được nhân viên xác nhận • Cập nhật mỗi 4 giây"
        actions={
          <Button variant="outline" size="sm" onClick={loadOrders} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Làm mới
          </Button>
        }
      />

      {isLoading ? (
        <Card className="p-10 text-center text-sm text-espresso/60">Đang tải màn hình bếp...</Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {renderColumn(
            'Chờ làm',
            <ChefHat className="w-4 h-4" />,
            'bg-amber-50 border-amber-200 text-amber-800',
            waiting,
            'WAITING'
          )}
          {renderColumn(
            'Đang pha chế / nấu',
            <Flame className="w-4 h-4" />,
            'bg-orange-50 border-orange-200 text-orange-800',
            preparing,
            'PREPARING'
          )}
          {renderColumn(
            'Sẵn sàng phục vụ',
            <Bell className="w-4 h-4" />,
            'bg-emerald-50 border-emerald-200 text-emerald-800',
            ready,
            'READY'
          )}
        </div>
      )}
    </div>
  );
}
