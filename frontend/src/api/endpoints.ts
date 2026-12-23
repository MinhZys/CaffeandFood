export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  // Menu
  MENU: {
    ITEMS: '/menu/items',
    CATEGORIES: '/menu/categories',
    ITEM_DETAIL: (id: number) => `/menu/items/${id}`,
  },
  // Orders
  ORDERS: {
    LIST: '/orders',
    CREATE: '/orders',
    DETAIL: (code: string) => `/orders/${code}`,
    UPDATE_STATUS: (id: number) => `/orders/${id}/status`,
    TABLES: '/orders/tables',
    TABLE_DETAIL: (token: string) => `/orders/tables/${token}`,
  },
  // Payments
  PAYMENTS: {
    INVOICES: '/payments/invoices',
    PROCESS: '/payments/process',
    DETAIL: (id: number) => `/payments/${id}`,
  },
  // Inventory
  INVENTORY: {
    INGREDIENTS: '/inventory/ingredients',
    RESTOCK: '/inventory/restock',
  },
  // Reports
  REPORTS: {
    REVENUE_DAILY: '/reports/revenue/daily',
    REVENUE_WEEKLY: '/reports/revenue/weekly',
    TOP_ITEMS: '/reports/top-items',
  },
};
