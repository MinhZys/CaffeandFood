export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'KITCHEN' | 'CASHIER' | 'CUSTOMER';

export interface User {
  id: number;
  username: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  email: string;
  phone?: string;
  active: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  displayOrder: number;
  active?: boolean;
  itemCount?: number;
}

export interface MenuItemOption {
  id: string;
  name: string;
  priceDelta: number; // Chênh lệch giá (VD: size lớn +10.000)
}

export interface MenuItem {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  available: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  preparationTimeMinutes?: number;
  sizes?: MenuItemOption[];
  toppings?: MenuItemOption[];
}

export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';

export interface RestaurantTable {
  id: number;
  tableNumber: string;
  name: string;
  capacity: number;
  floor: number;
  status: TableStatus;
  qrToken: string;
  currentOrderId?: number;
  currentOrderTotal?: number;
  occupiedAt?: string;
}

export interface CartItem {
  cartItemId: string; // unique ID trong giỏ hàng
  menuItem: MenuItem;
  selectedSize?: MenuItemOption;
  selectedToppings?: MenuItemOption[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  note?: string;
}

export type OrderStatus =
  | 'PENDING'      // Chờ nhân viên xác nhận
  | 'CONFIRMED'    // Đã xác nhận, gửi vào bếp
  | 'PREPARING'    // Đang pha chế/nấu
  | 'READY'        // Pha chế xong, chờ bưng
  | 'SERVED'       // Đã phục vụ tại bàn
  | 'COMPLETED'    // Đã thanh toán & hoàn tất
  | 'CANCELLED';   // Hủy đơn

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';
export type PaymentMethod = 'CASH' | 'QR_TRANSFER' | 'CARD' | 'E_WALLET';

export interface OrderItem {
  id: number;
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  sizeName?: string;
  toppings?: string[];
  note?: string;
  preparationStatus: 'PENDING' | 'PREPARING' | 'READY';
}

export interface Order {
  id: number;
  orderCode: string;
  tableId: number;
  tableName: string;
  floor: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  createdAt: string;
  note?: string;
  staffName?: string;
}

export interface Ingredient {
  id: number;
  name: string;
  sku: string;
  category: string;
  unit: string; // kg, lít, hộp, gói
  currentStock: number;
  minimumStock: number;
  costPerUnit: number;
  lastRestockedAt: string;
}

export interface DashboardStats {
  todayRevenue: number;           // Doanh thu thực tế đã thu
  pendingRevenue: number;         // Doanh thu từ đơn chờ thanh toán
  revenueGrowth: number;          // % tăng trưởng
  todayOrdersCount: number;
  ordersGrowth: number;
  occupiedTablesCount: number;
  totalTablesCount: number;
  averageOrderValue: number;
  activeStaffCount: number;
}
