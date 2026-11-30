import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export const useOrderStore = create()(persist((set, get) => ({
    orders: [],
    addOrder: (items, currentTable, paymentMethod, note) => {
        const timestamp = Date.now();
        const orderCode = `ORD-${new Date(timestamp).toISOString().slice(0, 10).replace(/-/g, '')}-${String(timestamp).slice(-4)}`;
        const order = {
            orderCode,
            tableName: currentTable?.name || 'Chưa xác định',
            floor: currentTable?.floor || 0,
            items,
            subtotal: items.reduce((sum, item) => sum + item.totalPrice, 0),
            paymentMethod,
            note,
            createdAt: new Date(timestamp).toISOString(),
            status: 'PENDING',
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
    },
    getOrder: (orderCode) => get().orders.find((order) => order.orderCode === orderCode),
}), { name: 'caffefood-local-orders' }));
