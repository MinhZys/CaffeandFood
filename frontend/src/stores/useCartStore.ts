import { create } from 'zustand';
import { CartItem, MenuItem, MenuItemOption, RestaurantTable } from '@/types';

interface CartState {
  items: CartItem[];
  currentTable: RestaurantTable | null;
  tableToken: string | null;
  setTableByToken: (token: string) => void;
  setTable: (table: RestaurantTable | null) => void;
  addItem: (
    item: MenuItem,
    options?: {
      size?: MenuItemOption;
      toppings?: MenuItemOption[];
      note?: string;
      quantity?: number;
    }
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotalItemsCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  currentTable: null,
  tableToken: null,
  setTableByToken: (token: string) => set({ tableToken: token }),
  setTable: (table: RestaurantTable | null) =>
    set({ currentTable: table, tableToken: table?.qrToken ?? null }),
  addItem: (menuItem, options) => {
    const size = options?.size;
    const toppings = options?.toppings || [];
    const note = options?.note || '';
    const quantity = options?.quantity || 1;

    // Tính giá từng món
    const sizeDelta = size?.priceDelta || 0;
    const toppingsDelta = toppings.reduce((sum, t) => sum + t.priceDelta, 0);
    const unitPrice = menuItem.price + sizeDelta + toppingsDelta;
    const totalPrice = unitPrice * quantity;

    // Định danh duy nhất theo cấu hình size và toppings
    const toppingIds = toppings.map((t) => t.id).sort().join('-');
    const cartItemId = `${menuItem.id}_${size?.id || 'default'}_${toppingIds}_${note}`;

    set((state) => {
      const existingIndex = state.items.findIndex((i) => i.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...state.items];
        const current = updated[existingIndex];
        const newQty = current.quantity + quantity;
        updated[existingIndex] = {
          ...current,
          quantity: newQty,
          totalPrice: current.unitPrice * newQty,
        };
        return { items: updated };
      }
      return {
        items: [
          ...state.items,
          {
            cartItemId,
            menuItem,
            selectedSize: size,
            selectedToppings: toppings,
            quantity,
            unitPrice,
            totalPrice,
            note,
          },
        ],
      };
    });
  },
  updateQuantity: (cartItemId, delta) => {
    set((state) => {
      const updated = state.items
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: item.unitPrice * newQty,
            };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null);
      return { items: updated };
    });
  },
  removeItem: (cartItemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.cartItemId !== cartItemId),
    }));
  },
  clearCart: () => set({ items: [] }),
  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.totalPrice, 0);
  },
  getTotalItemsCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
