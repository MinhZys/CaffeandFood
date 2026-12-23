import apiClient from './client';
import { OrderStatus, PaymentMethod, PaymentStatus } from '@/types';

export interface OrderItemOptionResponse {
  id: number;
  groupName: string;
  optionName: string;
  priceDelta: number;
}

export interface OrderItemResponse {
  id: number;
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  preparationStatus: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  note?: string;
  sizeName?: string;
  toppings?: string[];
  options: OrderItemOptionResponse[];
}

export interface OrderStatusHistoryResponse {
  id: number;
  previousStatus?: string;
  newStatus: string;
  changedByUserId?: number;
  note?: string;
  changedAt: string;
}

export interface OrderResponse {
  id: number;
  orderCode: string;
  tableId: number;
  tableNumber: string;
  tableName: string;
  floor: number;
  createdByUserId?: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discount: number;
  totalAmount: number;
  note?: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItemResponse[];
  history: OrderStatusHistoryResponse[];
}

export interface TableResponse {
  id: number;
  tableNumber: string;
  name: string;
  floor: number;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'OUT_OF_SERVICE';
  qrToken: string;
  currentOrderId?: number;
  currentOrderCode?: string;
  currentOrderStatus?: OrderStatus;
  currentOrderTotal?: number;
  occupiedAt?: string;
}

export interface CreateOrderPayload {
  tableId?: number;
  tableToken?: string;
  createdByUserId?: number;
  note?: string;
  items: {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    note?: string;
    options?: {
      groupName: string;
      optionName: string;
      priceDelta: number;
    }[];
  }[];
}

export interface InvoiceItemResponse {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PaymentTransactionResponse {
  id: number;
  invoiceId: number;
  paymentMethod: PaymentMethod;
  amount: number;
  status: string;
  transactionRef?: string;
  paidAt?: string;
}

export interface InvoiceResponse {
  id: number;
  invoiceNumber: string;
  orderId: number;
  orderCode: string;
  tableName: string;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
  cashierUserId?: number;
  issuedAt: string;
  items: InvoiceItemResponse[];
  payments: PaymentTransactionResponse[];
}

export async function listOrders(params?: { status?: string; userId?: number }): Promise<OrderResponse[]> {
  const { data } = await apiClient.get<OrderResponse[]>('/orders', { params });
  return data;
}

export async function getKitchenOrders(): Promise<OrderResponse[]> {
  const { data } = await apiClient.get<OrderResponse[]>('/orders/kitchen');
  return data;
}

export async function getOrderDetail(codeOrId: string | number): Promise<OrderResponse> {
  const { data } = await apiClient.get<OrderResponse>(`/orders/${codeOrId}`);
  return data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<OrderResponse> {
  const { data } = await apiClient.post<OrderResponse>('/orders', payload);
  return data;
}

export async function updateOrderStatus(
  codeOrId: string | number,
  status: OrderStatus,
  changedByUserId?: number,
  note?: string
): Promise<OrderResponse> {
  const { data } = await apiClient.patch<OrderResponse>(`/orders/${codeOrId}/status`, {
    status,
    changedByUserId,
    note,
  });
  return data;
}

export async function updateOrderItemStatus(
  orderId: number,
  itemId: number,
  status: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED',
  changedByUserId?: number
): Promise<OrderResponse> {
  const { data } = await apiClient.patch<OrderResponse>(`/orders/${orderId}/items/${itemId}/status`, {
    status,
    changedByUserId,
  });
  return data;
}

export async function listTables(): Promise<TableResponse[]> {
  const { data } = await apiClient.get<TableResponse[]>('/tables');
  return data;
}

export async function getTableByToken(token: string): Promise<TableResponse> {
  const { data } = await apiClient.get<TableResponse>(`/tables/${token}`);
  return data;
}

export async function updateTableStatus(
  tableId: number,
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'OUT_OF_SERVICE'
): Promise<TableResponse> {
  const { data } = await apiClient.patch<TableResponse>(`/tables/${tableId}/status`, { status });
  return data;
}

export async function createTable(payload: {
  tableNumber: string;
  name: string;
  floor: number;
  capacity: number;
}): Promise<TableResponse> {
  const { data } = await apiClient.post<TableResponse>('/tables', payload);
  return data;
}

export async function updateTable(
  tableId: number,
  payload: {
    tableNumber: string;
    name: string;
    floor: number;
    capacity: number;
    status?: string;
  }
): Promise<TableResponse> {
  const { data } = await apiClient.put<TableResponse>(`/tables/${tableId}`, payload);
  return data;
}

export async function deleteTable(tableId: number): Promise<void> {
  await apiClient.delete(`/tables/${tableId}`);
}

export async function regenerateTableQr(tableId: number): Promise<TableResponse> {
  const { data } = await apiClient.post<TableResponse>(`/tables/${tableId}/qr/regenerate`);
  return data;
}

export async function updateTableQr(tableId: number, qrToken: string): Promise<TableResponse> {
  const { data } = await apiClient.put<TableResponse>(`/tables/${tableId}/qr`, { qrToken });
  return data;
}

export async function deleteTableQr(tableId: number): Promise<TableResponse> {
  const { data } = await apiClient.delete<TableResponse>(`/tables/${tableId}/qr`);
  return data;
}

export async function listInvoices(): Promise<InvoiceResponse[]> {
  const { data } = await apiClient.get<InvoiceResponse[]>('/payments/invoices');
  return data;
}

export async function processPayment(payload: {
  orderId: number;
  paymentMethod: PaymentMethod;
  discountAmount?: number;
  vatRate?: number;
  cashierUserId?: number;
  note?: string;
}): Promise<InvoiceResponse> {
  const { data } = await apiClient.post<InvoiceResponse>('/payments/process', payload);
  return data;
}
