// Common types used across the application

export interface ApiResponse<T> {
  data: T;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface UserInfo {
  id: number;
  username: string;
  fullName: string;
  role: UserRole;
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'KITCHEN' | 'CASHIER';

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  categoryId: number;
  available: boolean;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  displayOrder: number;
}

export interface OrderItem {
  id: number;
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  note?: string;
}

export interface Order {
  id: number;
  tableId: number;
  tableName: string;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
