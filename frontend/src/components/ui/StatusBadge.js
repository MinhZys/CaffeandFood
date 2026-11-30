import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Badge } from './Badge';
export function StatusBadge({ status, size = 'md' }) {
    const statusConfig = {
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
    return (_jsxs(Badge, { variant: config.variant, size: size, children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-current opacity-80" }), config.label] }));
}
