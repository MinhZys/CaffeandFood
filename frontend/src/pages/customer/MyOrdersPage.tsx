import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { listOrders, OrderResponse } from '@/api/orders';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatTime } from '@/utils/formatters';
import { ArrowRight, Clock, ClipboardList, RefreshCw } from 'lucide-react';

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const data = await listOrders(user ? { userId: user.id } : undefined);
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const timer = window.setInterval(loadOrders, 6000);
    return () => window.clearInterval(timer);
  }, [user?.id]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <EmptyState
          title="Đăng nhập để xem lịch sử đơn hàng"
          description="Đăng nhập hoặc tạo tài khoản khách hàng để theo dõi trạng thái món ăn theo thời gian thực."
          actionLabel="Đăng nhập ngay"
          onAction={() => navigate('/login')}
        />
        <div className="mt-3 text-center">
          <Link to="/register" className="text-xs font-bold text-terracotta hover:underline">
            Chưa có tài khoản? Đăng ký ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-espresso flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-terracotta" />
            Đơn hàng của tôi
          </h1>
          <p className="text-xs text-espresso/60 mt-0.5">
            Tự động cập nhật trạng thái từ quầy và bếp mỗi 6 giây
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadOrders} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Làm mới
        </Button>
      </div>

      {isLoading ? (
        <Card className="p-8 text-center text-xs text-espresso/60">Đang tải danh sách đơn hàng...</Card>
      ) : orders.length === 0 ? (
        <EmptyState
          title="Bạn chưa có đơn hàng nào"
          description="Hãy chọn món từ thực đơn để bắt đầu trải nghiệm tại Caffe&Food."
          actionLabel="Xem thực đơn"
          onAction={() => navigate('/menu')}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} to={`/order/${order.orderCode}`} className="block">
              <Card className="p-4 hover:border-terracotta/50 transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-espresso">{order.orderCode}</span>
                      <StatusBadge status={order.status} size="sm" />
                    </div>
                    <p className="text-sm font-bold text-espresso mt-1">
                      {order.tableName} • {order.items.reduce((s, i) => s + i.quantity, 0)} món
                    </p>
                    <p className="text-xs text-espresso/50 flex items-center gap-1 mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-terracotta">
                      {formatCurrency(order.totalAmount)}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-espresso/70 mt-2">
                      Xem chi tiết <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
