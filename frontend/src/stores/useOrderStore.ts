import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, RestaurantTable } from '@/types';

export interface LocalOrder {
  orderCode: string;
  tableName: string;
  floor: number;
  items: CartItem[];
  subtotal: number;
  paymentMethod: 'CASH' | 'QR_TRANSFER';
  note: string;
  createdAt: string;
  status: 'PENDING';
}

interface OrderState {
  orders: LocalOrder[];
  addOrder: (
    items: CartItem[],
    currentTable: RestaurantTable | null,
    paymentMethod: 'CASH' | 'QR_TRANSFER',
    note: string
  ) => LocalOrder;
  getOrder: (orderCode: string) => LocalOrder | undefined;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (items, currentTable, paymentMethod, note) => {
        const timestamp = Date.now();
        const orderCode = `ORD-${new Date(timestamp).toISOString().slice(0, 10).replace(/-/g, '')}-${String(timestamp).slice(-4)}`;
        const order: LocalOrder = {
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
      getOrder: (orderCode) =>
        get().orders.find((order) => order.orderCode === orderCode),
    }),
    { name: 'caffefood-local-orders' }
  )
);
