export const API_ENDPOINTS = {
    // Auth
    AUTH: {
        LOGIN: '/auth/login',
        LOGOUT: '/auth/logout',
        ME: '/auth/me',
    },
    // Menu
    MENU: {
        ITEMS: '/menu/items',
        CATEGORIES: '/menu/categories',
        ITEM_DETAIL: (id) => `/menu/items/${id}`,
    },
    // Orders
    ORDERS: {
        LIST: '/orders',
        CREATE: '/orders',
        DETAIL: (code) => `/orders/${code}`,
        UPDATE_STATUS: (id) => `/orders/${id}/status`,
        TABLES: '/orders/tables',
        TABLE_DETAIL: (token) => `/orders/tables/${token}`,
    },
    // Payments
    PAYMENTS: {
        INVOICES: '/payments/invoices',
        PROCESS: '/payments/process',
        DETAIL: (id) => `/payments/${id}`,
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
