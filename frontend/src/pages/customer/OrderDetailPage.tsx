import { Link, useParams } from 'react-router-dom';
import { useOrderStore } from '@/stores/useOrderStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatTime } from '@/utils/formatters';
import { ArrowLeft, Clock } from 'lucide-react';

export default function OrderDetailPage() {
  const { orderCode } = useParams<{ orderCode: string }>();
  const getOrder = useOrderStore((state) => state.getOrder);
  const order = orderCode ? getOrder(orderCode) : undefined;

  if (!order) {
    return (
      <div className="max-w-xl mx-auto">
        <EmptyState
          title="Không tìm thấy đơn hàng"
          description="Đơn hàng không tồn tại hoặc đã được tạo ở một phiên trình duyệt khác."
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

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <Link
        to="/menu"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso/70 hover:text-espresso"
      >
        <ArrowLeft className="w-4 h-4" />
        Về thực đơn
      </Link>

      <Card className="text-center p-6">
        <div className="inline-block mb-3">
          <StatusBadge status="PENDING" size="md" />
        </div>
        <h2 className="text-xl font-black text-espresso">{order.tableName}</h2>
        <p className="text-xs text-espresso/60 mt-1 font-mono">Mã đơn: {order.orderCode}</p>
        <p className="text-xs text-espresso/50 mt-2 flex items-center justify-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {formatTime(order.createdAt)}
        </p>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chi tiết các món đã gọi</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-[#F2ECE3]">
          {order.items.map((item) => (
            <div key={item.cartItemId} className="py-3.5 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-espresso">
                  {item.menuItem.name}
                  <span className="text-xs text-terracotta bg-terracotta-light px-2 py-0.5 rounded-md ml-2">
                    x{item.quantity}
                  </span>
                </div>
                {item.selectedSize && (
                  <p className="text-xs text-espresso/60 mt-0.5">{item.selectedSize.name}</p>
                )}
                {item.note && (
                  <p className="text-xs text-espresso/50 italic mt-0.5">"{item.note}"</p>
                )}
              </div>
              <div className="text-sm font-extrabold text-espresso">
                {formatCurrency(item.totalPrice)}
              </div>
            </div>
          ))}

          <div className="pt-4 space-y-2">
            <div className="flex justify-between text-xs text-espresso/60">
              <span>Phương thức thanh toán</span>
              <span>{order.paymentMethod === 'CASH' ? 'Tiền mặt' : 'Chuyển khoản / QR'}</span>
            </div>
            {order.note && (
              <div className="flex justify-between text-xs text-espresso/60">
                <span>Ghi chú</span>
                <span>{order.note}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-espresso pt-2 border-t border-[#EDE5DA]">
              <span>Tổng thanh toán</span>
              <span className="text-terracotta text-base">{formatCurrency(order.subtotal)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Link to="/menu">
        <Button variant="primary" className="w-full">
          Gọi thêm món
        </Button>
      </Link>
    </div>
  );
}
