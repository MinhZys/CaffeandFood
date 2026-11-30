import { Badge } from './Badge';

export type StatusType =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'PAID'
  | 'UNPAID';

interface StatusBadgeProps {
  status: StatusType | string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const statusConfig: Record<string, { label: string; variant: 'default' | 'terracotta' | 'honey' | 'sage' | 'neutral' | 'outline' | 'danger' }> = {
    // Orders
    PENDING: { label: 'Chờ xác nhận', variant: 'honey' },
    CONFIRMED: { label: 'Đã xác nhận', variant: 'terracotta' },
    PREPARING: { label: 'Đang pha chế', variant: 'terracotta' },
    READY: { label: 'Sẵn sàng phục vụ', variant: 'sage' },
    SERVED: { label: 'Đã phục vụ', variant: 'default' },
    COMPLETED: { label: 'Hoàn thành', variant: 'sage' },
    CANCELLED: { label: 'Đã hủy', variant: 'danger' },

    // Tables
    AVAILABLE: { label: 'Bàn trống', variant: 'sage' },
    OCCUPIED: { label: 'Đang có khách', variant: 'terracotta' },
    RESERVED: { label: 'Đã đặt trước', variant: 'honey' },

    // Payments
    PAID: { label: 'Đã thanh toán', variant: 'sage' },
    UNPAID: { label: 'Chờ thanh toán', variant: 'honey' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' };

  return (
    <Badge variant={config.variant} size={size}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {config.label}
    </Badge>
  );
}
