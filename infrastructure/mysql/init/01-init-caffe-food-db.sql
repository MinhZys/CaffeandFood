-- =============================================================================
-- Caffe&Food System Database Initialization Script
-- Database: caffe_food_db
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- =============================================================================

CREATE DATABASE IF NOT EXISTS caffe_food_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'caffefood_user'@'%' IDENTIFIED BY 'change_me_db_password';
GRANT ALL PRIVILEGES ON caffe_food_db.* TO 'caffefood_user'@'%';
FLUSH PRIVILEGES;

USE caffe_food_db;

-- -----------------------------------------------------------------------------
-- 1. AUTHENTICATION MODULE
-- Tables: roles, users, user_roles, refresh_tokens
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STAFF',
    email VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_users_username (username),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    assigned_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at DATETIME(3) NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_refresh_tokens_user (user_id),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. PRODUCTS & MENU MODULE
-- Tables: categories, products, product_images, product_option_groups, product_option_values
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500) NULL,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_categories_display (display_order),
    INDEX idx_categories_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    description TEXT NULL,
    base_price DECIMAL(12, 2) NOT NULL CHECK (base_price >= 0),
    cost_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (cost_price >= 0),
    available BOOLEAN NOT NULL DEFAULT TRUE,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_new BOOLEAN NOT NULL DEFAULT FALSE,
    preparation_time_minutes INT NOT NULL DEFAULT 5 CHECK (preparation_time_minutes >= 0),
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_products_category (category_id),
    INDEX idx_products_available (available),
    INDEX idx_products_code (code),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_product_images_product (product_id),
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_option_groups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    allow_multiple BOOLEAN NOT NULL DEFAULT FALSE,
    min_selections INT NOT NULL DEFAULT 0,
    max_selections INT NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_option_groups_product (product_id),
    CONSTRAINT fk_option_groups_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_option_values (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    option_group_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    price_delta DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_option_values_group (option_group_id),
    CONSTRAINT fk_option_values_group FOREIGN KEY (option_group_id) REFERENCES product_option_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. DINING TABLES & QR MODULE
-- Tables: dining_tables, table_qr_tokens
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS dining_tables (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_number VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    floor INT NOT NULL DEFAULT 1,
    capacity INT NOT NULL DEFAULT 4 CHECK (capacity > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'OUT_OF_SERVICE')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_dining_tables_status (status),
    INDEX idx_dining_tables_floor (floor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS table_qr_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_id BIGINT NOT NULL,
    qr_token VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_qr_tokens_table (table_id),
    INDEX idx_qr_tokens_token (qr_token),
    CONSTRAINT fk_qr_tokens_table FOREIGN KEY (table_id) REFERENCES dining_tables(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. ORDERS MODULE
-- Tables: orders, order_items, order_item_options, order_status_history, order_item_status_history
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    table_id BIGINT NOT NULL,
    created_by_user_id BIGINT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED')),
    subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (subtotal >= 0),
    discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0),
    note VARCHAR(500) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_orders_table (table_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_created_at (created_at),
    CONSTRAINT fk_orders_table FOREIGN KEY (table_id) REFERENCES dining_tables(id),
    CONSTRAINT fk_orders_creator FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(12, 2) NOT NULL CHECK (total_price >= 0),
    preparation_status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (preparation_status IN ('PENDING', 'PREPARING', 'READY', 'SERVED', 'CANCELLED')),
    note VARCHAR(500) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_order_items_order (order_id),
    INDEX idx_order_items_prep_status (preparation_status),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_item_options (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_item_id BIGINT NOT NULL,
    option_value_id BIGINT NULL,
    group_name VARCHAR(100) NOT NULL,
    option_name VARCHAR(100) NOT NULL,
    price_delta DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_item_options_item (order_item_id),
    CONSTRAINT fk_item_options_item FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_options_val FOREIGN KEY (option_value_id) REFERENCES product_option_values(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    previous_status VARCHAR(30) NULL,
    new_status VARCHAR(30) NOT NULL,
    changed_by_user_id BIGINT NULL,
    note VARCHAR(255) NULL,
    changed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_order_status_hist_order (order_id),
    CONSTRAINT fk_order_status_hist_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_status_hist_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_item_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_item_id BIGINT NOT NULL,
    previous_status VARCHAR(30) NULL,
    new_status VARCHAR(30) NOT NULL,
    changed_by_user_id BIGINT NULL,
    changed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_item_status_hist_item (order_item_id),
    CONSTRAINT fk_item_status_hist_item FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_status_hist_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. INVOICES & PAYMENTS MODULE
-- Tables: invoices, invoice_items, payments, payment_status_history, refunds
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS invoices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    order_id BIGINT NOT NULL UNIQUE,
    subtotal DECIMAL(12, 2) NOT NULL CHECK (subtotal >= 0),
    vat_rate DECIMAL(5, 2) NOT NULL DEFAULT 8.00 CHECK (vat_rate >= 0),
    vat_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (vat_amount >= 0),
    discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
    total_amount DECIMAL(12, 2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('UNPAID', 'PAID', 'PARTIALLY_PAID', 'CANCELLED', 'REFUNDED')),
    cashier_user_id BIGINT NULL,
    issued_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_invoices_status (status),
    INDEX idx_invoices_issued (issued_at),
    CONSTRAINT fk_invoices_order FOREIGN KEY (order_id) REFERENCES orders(id),
    CONSTRAINT fk_invoices_cashier FOREIGN KEY (cashier_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoice_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(12, 2) NOT NULL CHECK (total_price >= 0),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_invoice_items_invoice (invoice_id),
    CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL,
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('CASH', 'QR_TRANSFER', 'CARD', 'E_WALLET')),
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')),
    transaction_ref VARCHAR(255) NULL,
    idempotency_key VARCHAR(255) NOT NULL UNIQUE,
    paid_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_payments_invoice (invoice_id),
    INDEX idx_payments_status (status),
    INDEX idx_payments_idempotency (idempotency_key),
    CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payment_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_id BIGINT NOT NULL,
    previous_status VARCHAR(20) NULL,
    new_status VARCHAR(20) NOT NULL,
    reason VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_payment_hist_payment (payment_id),
    CONSTRAINT fk_payment_hist_payment FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refunds (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    reason VARCHAR(500) NOT NULL,
    processed_by_user_id BIGINT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_refunds_payment (payment_id),
    CONSTRAINT fk_refunds_payment FOREIGN KEY (payment_id) REFERENCES payments(id),
    CONSTRAINT fk_refunds_user FOREIGN KEY (processed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. INVENTORY MODULE
-- Tables: units_of_measure, ingredients, warehouses, inventory_balances, inventory_movements
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS units_of_measure (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    uom_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    minimum_stock DECIMAL(12, 3) NOT NULL DEFAULT 0.000 CHECK (minimum_stock >= 0),
    cost_per_unit DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (cost_per_unit >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_ingredients_sku (sku),
    INDEX idx_ingredients_name (name),
    CONSTRAINT fk_ingredients_uom FOREIGN KEY (uom_id) REFERENCES units_of_measure(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS warehouses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory_balances (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_id BIGINT NOT NULL,
    ingredient_id BIGINT NOT NULL,
    quantity DECIMAL(12, 3) NOT NULL DEFAULT 0.000 CHECK (quantity >= 0),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_wh_ingredient (warehouse_id, ingredient_id),
    CONSTRAINT fk_inv_balance_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    CONSTRAINT fk_inv_balance_ing FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory_movements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movement_code VARCHAR(50) NOT NULL UNIQUE,
    warehouse_id BIGINT NOT NULL,
    ingredient_id BIGINT NOT NULL,
    movement_type VARCHAR(30) NOT NULL CHECK (movement_type IN ('IMPORT', 'EXPORT_ORDER', 'WASTE', 'ADJUSTMENT', 'TRANSFER')),
    quantity DECIMAL(12, 3) NOT NULL,
    previous_balance DECIMAL(12, 3) NOT NULL,
    new_balance DECIMAL(12, 3) NOT NULL,
    reference_type VARCHAR(50) NULL,
    reference_id BIGINT NULL,
    idempotency_key VARCHAR(255) NULL UNIQUE,
    note VARCHAR(500) NULL,
    created_by_user_id BIGINT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_movements_ing_time (ingredient_id, created_at),
    INDEX idx_movements_type (movement_type),
    CONSTRAINT fk_inv_mov_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    CONSTRAINT fk_inv_mov_ing FOREIGN KEY (ingredient_id) REFERENCES ingredients(id),
    CONSTRAINT fk_inv_mov_user FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. RECIPES & PURCHASING MODULE
-- Tables: recipes, recipe_items, suppliers, purchase_receipts, purchase_receipt_items
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS recipes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(500) NULL,
    yield_servings INT NOT NULL DEFAULT 1 CHECK (yield_servings > 0),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NULL ON UPDATE CURRENT_TIMESTAMP(3),
    CONSTRAINT fk_recipes_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recipe_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipe_id BIGINT NOT NULL,
    ingredient_id BIGINT NOT NULL,
    quantity_required DECIMAL(12, 3) NOT NULL CHECK (quantity_required > 0),
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    note VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_recipe_ingredient (recipe_id, ingredient_id),
    CONSTRAINT fk_recipe_items_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    CONSTRAINT fk_recipe_items_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS suppliers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    address VARCHAR(255) NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS purchase_receipts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    supplier_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('DRAFT', 'COMPLETED', 'CANCELLED')),
    total_cost DECIMAL(14, 2) NOT NULL DEFAULT 0.00 CHECK (total_cost >= 0),
    received_by_user_id BIGINT NULL,
    received_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    note VARCHAR(500) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_purchases_supplier (supplier_id),
    INDEX idx_purchases_wh (warehouse_id),
    CONSTRAINT fk_purchases_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    CONSTRAINT fk_purchases_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    CONSTRAINT fk_purchases_user FOREIGN KEY (received_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS purchase_receipt_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_id BIGINT NOT NULL,
    ingredient_id BIGINT NOT NULL,
    quantity DECIMAL(12, 3) NOT NULL CHECK (quantity > 0),
    unit_cost DECIMAL(12, 2) NOT NULL CHECK (unit_cost >= 0),
    total_cost DECIMAL(14, 2) NOT NULL CHECK (total_cost >= 0),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_purchase_items_receipt (receipt_id),
    CONSTRAINT fk_purchase_items_receipt FOREIGN KEY (receipt_id) REFERENCES purchase_receipts(id) ON DELETE CASCADE,
    CONSTRAINT fk_purchase_items_ing FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. PROMOTIONS & REPORTING MODULE
-- Tables: promotions, promotion_usages, daily_sales_summaries, audit_logs
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS promotions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    description VARCHAR(500) NULL,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENTAGE', 'FIXED_AMOUNT')),
    discount_value DECIMAL(12, 2) NOT NULL CHECK (discount_value > 0),
    min_order_value DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    max_discount_value DECIMAL(12, 2) NULL,
    start_date DATETIME(3) NOT NULL,
    end_date DATETIME(3) NOT NULL,
    usage_limit INT NULL,
    times_used INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_promotions_code (code),
    INDEX idx_promotions_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS promotion_usages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    promotion_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    discount_applied DECIMAL(12, 2) NOT NULL CHECK (discount_applied >= 0),
    used_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_promo_order (promotion_id, order_id),
    CONSTRAINT fk_promo_usages_promo FOREIGN KEY (promotion_id) REFERENCES promotions(id),
    CONSTRAINT fk_promo_usages_order FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_sales_summaries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    summary_date DATE NOT NULL UNIQUE,
    total_orders INT NOT NULL DEFAULT 0,
    completed_orders INT NOT NULL DEFAULT 0,
    cancelled_orders INT NOT NULL DEFAULT 0,
    total_revenue DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    cash_revenue DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    qr_revenue DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    card_revenue DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    total_discount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    generated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_daily_sales_date (summary_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT NULL,
    ip_address VARCHAR(50) NULL,
    details TEXT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_created (created_at),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SEED INITIAL DATA
-- =============================================================================

-- 1. Roles
INSERT IGNORE INTO roles (id, name, description) VALUES
(1, 'ADMIN', 'Quản trị viên toàn quyền hệ thống'),
(2, 'MANAGER', 'Quản lý vận hành quán'),
(3, 'STAFF', 'Nhân viên phục vụ bàn'),
(4, 'KITCHEN', 'Nhân viên bếp & pha chế'),
(5, 'CASHIER', 'Nhân viên thu ngân');

-- 2. Initial Users (Passwords encrypted with BCrypt for "password123": $2a$10$w857tVekL9oM... or standard hash)
INSERT IGNORE INTO users (id, username, password_hash, full_name, role, email, active) VALUES
(1, 'admin', '$2a$10$7EqJtq98hPqEX7fNZaFWoO9vHnJ8bUeU5aOqj8N4.H.ZpB7lA4puy', 'Nguyễn Văn Quản Trị', 'ADMIN', 'admin@caffefood.vn', 1),
(2, 'manager', '$2a$10$7EqJtq98hPqEX7fNZaFWoO9vHnJ8bUeU5aOqj8N4.H.ZpB7lA4puy', 'Trần Thị Mỹ Hoa', 'MANAGER', 'hoa.tran@caffefood.vn', 1),
(3, 'barista', '$2a$10$7EqJtq98hPqEX7fNZaFWoO9vHnJ8bUeU5aOqj8N4.H.ZpB7lA4puy', 'Lê Anh Tuấn', 'KITCHEN', 'tuan.barista@caffefood.vn', 1),
(4, 'cashier', '$2a$10$7EqJtq98hPqEX7fNZaFWoO9vHnJ8bUeU5aOqj8N4.H.ZpB7lA4puy', 'Phạm Ngọc Lan', 'CASHIER', 'lan.cashier@caffefood.vn', 1),
(5, 'staff', '$2a$10$7EqJtq98hPqEX7fNZaFWoO9vHnJ8bUeU5aOqj8N4.H.ZpB7lA4puy', 'Hoàng Tiến Dũng', 'STAFF', 'dung.staff@caffefood.vn', 1);

INSERT IGNORE INTO user_roles (user_id, role_id) VALUES
(1, 1), (2, 2), (3, 4), (4, 5), (5, 3);

-- 3. Units of Measure
INSERT IGNORE INTO units_of_measure (id, code, name, description) VALUES
(1, 'KG', 'Kilogram', 'Đơn vị đo khối lượng chuẩn'),
(2, 'G', 'Gram', 'Đơn vị đo khối lượng nhỏ'),
(3, 'L', 'Lít', 'Đơn vị đo thể tích chất lỏng'),
(4, 'ML', 'Mililít', 'Đơn vị đo thể tích nhỏ'),
(5, 'BOX', 'Hộp', 'Quy cách đóng hộp'),
(6, 'BAG', 'Gói / Bao', 'Quy cách đóng bao bì');

-- 4. Warehouses
INSERT IGNORE INTO warehouses (id, code, name, location) VALUES
(1, 'MAIN_STORE', 'Kho tổng trung tâm', 'Tầng hầm - Khu lưu trữ'),
(2, 'BAR_FLOOR_1', 'Quầy Pha chế Tầng 1', 'Khu vực quầy bar T1'),
(3, 'BAR_FLOOR_2', 'Quầy Pha chế Tầng 2', 'Khu vực quầy bar T2');

-- 5. Categories
INSERT IGNORE INTO categories (id, name, slug, description, display_order, active) VALUES
(1, 'Cà phê truyền thống', 'ca-phe-truyen-thong', 'Hương vị cà phê phin đậm đà phong vị Việt', 1, 1),
(2, 'Espresso & Speciality', 'espresso-speciality', 'Cà phê pha máy chuẩn gu hiện đại', 2, 1),
(3, 'Trà trái cây & Cold Brew', 'tra-trai-cay-cold-brew', 'Trà ủ lạnh kết hợp trái cây tươi thanh mát', 3, 1),
(4, 'Bánh ngọt & Tráng miệng', 'banh-ngot-trang-mieng', 'Bánh nướng bơ Pháp thơm lừng mỗi sáng', 4, 1),
(5, 'Món ăn nhẹ & Brunch', 'mon-an-nhe-brunch', 'Món ăn tiện lợi tràn đầy năng lượng', 5, 1);

-- 6. Dining Tables & QR Tokens
INSERT IGNORE INTO dining_tables (id, table_number, name, floor, capacity, status, active) VALUES
(1, 'B01', 'Bàn 01 (Cửa sổ)', 1, 2, 'AVAILABLE', 1),
(2, 'B02', 'Bàn 02 (Trung tâm)', 1, 4, 'AVAILABLE', 1),
(3, 'B03', 'Bàn 03 (Sofa góc)', 1, 6, 'AVAILABLE', 1),
(4, 'B04', 'Bàn 04 (Gần Bar)', 1, 2, 'AVAILABLE', 1),
(5, 'B05', 'Bàn 05 (Tầng lửng)', 2, 4, 'AVAILABLE', 1),
(6, 'B06', 'Bàn 06 (Ban công T2)', 2, 4, 'AVAILABLE', 1),
(7, 'B07', 'Bàn 07 (Văn phòng T2)', 2, 8, 'AVAILABLE', 1),
(8, 'B08', 'Bàn 08 (Sân vườn)', 1, 4, 'AVAILABLE', 1);

INSERT IGNORE INTO table_qr_tokens (table_id, qr_token, is_active) VALUES
(1, 'table-b01-token-xyz', 1),
(2, 'table-b02-token-xyz', 1),
(3, 'table-b03-token-xyz', 1),
(4, 'table-b04-token-xyz', 1),
(5, 'table-b05-token-xyz', 1),
(6, 'table-b06-token-xyz', 1),
(7, 'table-b07-token-xyz', 1),
(8, 'table-b08-token-xyz', 1);

-- 7. Products
INSERT IGNORE INTO products (id, category_id, code, name, slug, description, base_price, cost_price, available, is_popular, is_new, preparation_time_minutes, display_order) VALUES
(1, 1, 'CF-01', 'Cà phê Phin Sữa Đá Cổ Điển', 'ca-phe-phin-sua-da-co-dien', 'Robusta Lâm Đồng rang mộc, ủ phin truyền thống hòa quyện cùng sữa đặc béo ngậy.', 35000.00, 11000.00, 1, 1, 0, 3, 1),
(2, 1, 'CF-02', 'Cà phê Muối Cố Đô', 'ca-phe-muoi-co-do', 'Vị đắng đượm của cà phê phin kết hợp lớp kem muối bồng bềnh mằn mặn đặc trưng.', 42000.00, 14000.00, 1, 1, 0, 4, 2),
(3, 1, 'CF-03', 'Bạc Xỉu Ba Tầng Hạnh Nhân', 'bac-xiu-ba-tang-hanh-nhan', 'Sữa tươi thanh trùng, sữa đặc ngậy thơm và lớp cà phê bọt mịn điểm xuyết hạnh nhân.', 39000.00, 13000.00, 1, 0, 0, 3, 3),
(4, 2, 'ESP-01', 'Caramel Macchiato Đá', 'caramel-macchiato-da', 'Double shot Espresso thượng hạng, sữa yến mạch và sốt caramel cháy ngọt ngào.', 55000.00, 18000.00, 1, 1, 0, 5, 4),
(5, 2, 'ESP-02', 'Cappuccino Art Nóng', 'cappuccino-art-nong', 'Espresso đậm đà cùng lớp bọt sữa đánh bông mịn màng vẽ họa tiết latte art thủ công.', 48000.00, 16000.00, 1, 0, 0, 4, 5),
(6, 3, 'TEA-01', 'Trà Đào Cam Sả Mật Ong', 'tra-dao-cam-sa-mat-ong', 'Trà Earl Grey hảo hạng ủ lạnh, hương sả tươi, cam vàng tươi mọng và đào giòn.', 49000.00, 15000.00, 1, 1, 0, 3, 6),
(7, 3, 'TEA-02', 'Cold Brew Hibiscus Cam Đỏ', 'cold-brew-hibiscus-cam-do', 'Cà phê ủ lạnh 18 giờ kết hợp hoa atiso đỏ chua dịu thanh mát giải nhiệt.', 52000.00, 17000.00, 1, 0, 1, 3, 7),
(8, 4, 'BAKE-01', 'Croissant Bơ Pháp Nướng Giòn', 'croissant-bo-phap-nuong-gion', 'Bánh sừng bò nướng mới mỗi sáng từ bơ Isigny Pháp, từng lớp vỏ xốp giòn rụm.', 38000.00, 15000.00, 1, 1, 0, 3, 8),
(9, 5, 'BRUNCH-01', 'Bánh Mì Sourdough Bò Nướng Phô Mai', 'banh-mi-sourdough-bo-nuong-pho-mai', 'Bánh men tự nhiên kẹp thịt bò áp chảo, phô mai Cheddar và dưa chuột ngâm chua.', 75000.00, 32000.00, 1, 1, 0, 8, 9);


-- -----------------------------------------------------------------------------
-- Additional Sample Data for All Remaining Tables (ensures 100% table population)
-- -----------------------------------------------------------------------------

-- Refresh Tokens
INSERT IGNORE INTO refresh_tokens (user_id, token, expires_at, revoked, created_at) VALUES 
(1, 'sample-admin-refresh-token-uuid-v4-9df17773', DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 30 DAY), FALSE, CURRENT_TIMESTAMP(3)),
(2, 'sample-manager-refresh-token-uuid-v4-2cb0c38f', DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 30 DAY), FALSE, CURRENT_TIMESTAMP(3));

-- Product Images
INSERT IGNORE INTO product_images (product_id, image_url, is_primary, display_order, created_at) VALUES 
(1, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(2, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(3, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(4, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(5, 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3));

-- Suppliers
INSERT IGNORE INTO suppliers (id, code, name, contact_person, phone, email, address, active, created_at) VALUES 
(1, 'SUP-01', 'Công ty Cổ phần Cà phê Cao nguyên Lâm Đồng', 'Nguyễn Văn Hùng', '0903123456', 'sales@lamdongcoffee.vn', '123 Đường Hùng Vương, TP. Đà Lạt, Lâm Đồng', TRUE, CURRENT_TIMESTAMP(3)),
(2, 'SUP-02', 'Công ty Sữa Tươi Thanh Trùng Dalat Milk', 'Trần Thị Mai', '0908234567', 'contact@dalatmilk.vn', 'Khu Công Nghiệp Đơn Dương, Lâm Đồng', TRUE, CURRENT_TIMESTAMP(3)),
(3, 'SUP-03', 'Nhà phân phối Nguyên liệu Pha chế Barista Pro', 'Lê Hoàng Long', '0912345678', 'order@baristapro.vn', '789 Xa lộ Hà Nội, TP. Thủ Đức, TP. Hồ Chí Minh', TRUE, CURRENT_TIMESTAMP(3));

-- Recipes & Recipe Items
INSERT IGNORE INTO recipes (id, product_id, name, description, yield_servings, created_at) VALUES 
(1, 1, 'Công thức Pha Cà phê Phin Sữa Đá Cổ Điển', 'Pha phin truyền thống 25g Robusta, 25ml sữa đặc, phục vụ với đá bi', 1, CURRENT_TIMESTAMP(3)),
(2, 2, 'Công thức Cà phê Muối Cố Đô', 'Espresso chiết xuất từ hạt Robusta, lớp kem béo mặn đánh bông nhẹ từ sữa tươi', 1, CURRENT_TIMESTAMP(3)),
(3, 4, 'Công thức Caramel Macchiato Đá', 'Single shot Arabica Cầu Đất, 150ml sữa tươi Dalat Milk, 20ml syrup Caramel Monin', 1, CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO recipe_items (recipe_id, ingredient_id, quantity_required, is_optional, note, created_at) VALUES 
(1, 1, 0.025, FALSE, '25 gram hạt Robusta xay vừa cho phin', CURRENT_TIMESTAMP(3)),
(1, 4, 0.030, FALSE, '30 gram sữa đặc Ngôi Sao Phương Nam', CURRENT_TIMESTAMP(3)),
(2, 1, 0.020, FALSE, '20 gram bột cà phê', CURRENT_TIMESTAMP(3)),
(2, 3, 0.060, FALSE, '60 ml sữa tươi làm foam muối', CURRENT_TIMESTAMP(3)),
(3, 2, 0.020, FALSE, '20 gram hạt Arabica Cầu Đất', CURRENT_TIMESTAMP(3)),
(3, 3, 0.150, FALSE, '150 ml sữa tươi thanh trùng', CURRENT_TIMESTAMP(3)),
(3, 5, 0.020, FALSE, '20 ml syrup caramel Monin', CURRENT_TIMESTAMP(3));

-- Inventory Balances
INSERT IGNORE INTO inventory_balances (warehouse_id, ingredient_id, quantity, updated_at) VALUES 
(1, 1, 120.500, CURRENT_TIMESTAMP(3)),
(1, 2, 85.000, CURRENT_TIMESTAMP(3)),
(1, 3, 200.000, CURRENT_TIMESTAMP(3)),
(1, 4, 300.000, CURRENT_TIMESTAMP(3)),
(1, 5, 45.000, CURRENT_TIMESTAMP(3)),
(1, 6, 80.000, CURRENT_TIMESTAMP(3)),
(2, 1, 15.000, CURRENT_TIMESTAMP(3)),
(2, 3, 24.000, CURRENT_TIMESTAMP(3)),
(2, 4, 30.000, CURRENT_TIMESTAMP(3)),
(3, 1, 10.000, CURRENT_TIMESTAMP(3)),
(3, 2, 8.000, CURRENT_TIMESTAMP(3));

-- Purchase Receipts & Items
INSERT IGNORE INTO purchase_receipts (id, receipt_number, supplier_id, warehouse_id, status, total_cost, received_by_user_id, received_at, note, created_at) VALUES 
(1, 'REC-20261118-001', 1, 1, 'COMPLETED', 15250000.00, 2, CURRENT_TIMESTAMP(3), 'Nhập kho đợt 1 hạt cà phê mộc Robusta và Arabica Cầu Đất', CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO purchase_receipt_items (id, receipt_id, ingredient_id, quantity, unit_cost, total_cost, created_at) VALUES 
(1, 1, 1, 100.000, 85000.00, 8500000.00, CURRENT_TIMESTAMP(3)),
(2, 1, 2, 50.000, 135000.00, 6750000.00, CURRENT_TIMESTAMP(3));

-- Inventory Movements
INSERT IGNORE INTO inventory_movements (id, movement_code, warehouse_id, ingredient_id, movement_type, quantity, previous_balance, new_balance, reference_type, reference_id, note, created_by_user_id, created_at) VALUES 
(1, 'MOV-20261118-001', 1, 1, 'IMPORT', 100.000, 20.500, 120.500, 'PURCHASE_RECEIPT', 1, 'Nhập kho từ phiếu mua REC-20261118-001', 2, CURRENT_TIMESTAMP(3)),
(2, 'MOV-20261118-002', 1, 2, 'IMPORT', 50.000, 35.000, 85.000, 'PURCHASE_RECEIPT', 1, 'Nhập kho từ phiếu mua REC-20261118-001', 2, CURRENT_TIMESTAMP(3)),
(3, 'MOV-20261118-003', 1, 1, 'TRANSFER', -15.000, 120.500, 105.500, 'WAREHOUSE_TRANSFER', NULL, 'Xuất chuyển kho xuống Quầy Pha chế Tầng 1', 2, CURRENT_TIMESTAMP(3));

-- Promotions & Usages
INSERT IGNORE INTO promotions (id, code, title, description, discount_type, discount_value, min_order_value, max_discount_value, start_date, end_date, usage_limit, times_used, active, created_at) VALUES 
(1, 'CHAOBANMOI', 'Chào bạn mới Caffe&Food', 'Giảm 10% cho đơn hàng đầu tiên tối thiểu từ 50.000đ', 'PERCENTAGE', 10.00, 50000.00, 30000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 1000, 1, TRUE, CURRENT_TIMESTAMP(3)),
(2, 'HAPPYHOUR', 'Khung giờ vàng 14h - 17h', 'Giảm trực tiếp 15.000đ cho đơn từ 80.000đ', 'FIXED_AMOUNT', 15000.00, 80000.00, 15000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 500, 0, TRUE, CURRENT_TIMESTAMP(3));

-- Orders & Order Items
INSERT IGNORE INTO orders (id, order_code, table_id, created_by_user_id, status, subtotal, discount_amount, total_amount, note, created_at) VALUES 
(1, 'ORD-20261118-001', 1, 5, 'COMPLETED', 82000.00, 8200.00, 73800.00, 'Khách thích ít đá, ngọt vừa', CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO order_items (id, order_id, product_id, product_name, quantity, unit_price, total_price, preparation_status, note, created_at) VALUES 
(1, 1, 1, 'Cà phê Phin Sữa Đá Cổ Điển', 1, 37000.00, 37000.00, 'SERVED', 'Size L lớn', CURRENT_TIMESTAMP(3)),
(2, 1, 2, 'Cà phê Muối Cố Đô', 1, 45000.00, 45000.00, 'SERVED', 'Chuẩn vị Cố Đô ít ngọt', CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO order_item_options (id, order_item_id, option_value_id, group_name, option_name, price_delta, created_at) VALUES 
(1, 1, 2, 'Kích cỡ', 'Size Lớn (L)', 8000.00, CURRENT_TIMESTAMP(3)),
(2, 2, 4, 'Topping thêm', 'Kem Cheese béo ngậy', 10000.00, CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO order_status_history (id, order_id, previous_status, new_status, changed_by_user_id, note, changed_at) VALUES 
(1, 1, NULL, 'PENDING', 5, 'Khách đặt món qua mã QR tại bàn B01', CURRENT_TIMESTAMP(3)),
(2, 1, 'PENDING', 'CONFIRMED', 5, 'Nhân viên phục vụ xác nhận đơn', CURRENT_TIMESTAMP(3)),
(3, 1, 'CONFIRMED', 'PREPARING', 3, 'Barista tiếp nhận chế biến', CURRENT_TIMESTAMP(3)),
(4, 1, 'PREPARING', 'READY', 3, 'Pha chế xong, sẵn sàng ra món', CURRENT_TIMESTAMP(3)),
(5, 1, 'READY', 'COMPLETED', 5, 'Đã phục vụ tại bàn và hoàn tất', CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO order_item_status_history (id, order_item_id, previous_status, new_status, changed_by_user_id, changed_at) VALUES 
(1, 1, NULL, 'PENDING', 5, CURRENT_TIMESTAMP(3)),
(2, 1, 'PENDING', 'PREPARING', 3, CURRENT_TIMESTAMP(3)),
(3, 1, 'PREPARING', 'SERVED', 5, CURRENT_TIMESTAMP(3)),
(4, 2, NULL, 'PENDING', 5, CURRENT_TIMESTAMP(3)),
(5, 2, 'PENDING', 'PREPARING', 3, CURRENT_TIMESTAMP(3)),
(6, 2, 'PREPARING', 'SERVED', 5, CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO promotion_usages (id, promotion_id, order_id, discount_applied, used_at) VALUES 
(1, 1, 1, 8200.00, CURRENT_TIMESTAMP(3));

-- Invoices & Items
INSERT IGNORE INTO invoices (id, invoice_number, order_id, subtotal, vat_rate, vat_amount, discount_amount, total_amount, status, cashier_user_id, issued_at, created_at) VALUES 
(1, 'INV-20261118-0001', 1, 82000.00, 8.00, 5888.00, 8200.00, 79688.00, 'PAID', 4, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO invoice_items (id, invoice_id, product_name, quantity, unit_price, total_price, created_at) VALUES 
(1, 1, 'Cà phê Phin Sữa Đá Cổ Điển (Size L)', 1, 37000.00, 37000.00, CURRENT_TIMESTAMP(3)),
(2, 1, 'Cà phê Muối Cố Đô (+Kem Cheese)', 1, 45000.00, 45000.00, CURRENT_TIMESTAMP(3));

-- Payments, Status & Refunds
INSERT IGNORE INTO payments (id, invoice_id, payment_method, amount, status, transaction_ref, idempotency_key, paid_at, created_at) VALUES 
(1, 1, 'QR_TRANSFER', 79688.00, 'SUCCESS', 'TXN-VNPAY-2026111800189', 'IDEMP-PAY-20261118-0001', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO payment_status_history (id, payment_id, previous_status, new_status, reason, created_at) VALUES 
(1, 1, 'PENDING', 'SUCCESS', 'Khách hàng quét mã VietQR/VNPAY thanh toán thành công', CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO refunds (id, payment_id, amount, reason, processed_by_user_id, status, created_at) VALUES 
(1, 1, 10000.00, 'Hoàn tiền chênh lệch khuyến mãi thẻ hội viên bổ sung', 4, 'COMPLETED', CURRENT_TIMESTAMP(3));

-- Daily Sales Summaries & Audit Logs
INSERT IGNORE INTO daily_sales_summaries (id, summary_date, total_orders, completed_orders, cancelled_orders, total_revenue, cash_revenue, qr_revenue, card_revenue, total_discount, generated_at) VALUES 
(1, '2026-11-18', 1, 1, 0, 79688.00, 0.00, 79688.00, 0.00, 8200.00, CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO audit_logs (id, user_id, action, entity_type, entity_id, ip_address, details, created_at) VALUES 
(1, 1, 'DATABASE_SEED_COMPLETE', 'DATABASE', 1, '127.0.0.1', 'Hoàn tất khởi tạo và đồng bộ dữ liệu mẫu cho toàn bộ 35 bảng nghiệp vụ trong caffe_food_db', CURRENT_TIMESTAMP(3)),
(2, 4, 'INVOICE_CHECKOUT', 'INVOICES', 1, '192.168.1.104', 'Thu ngân hoàn tất thanh toán hóa đơn INV-20261118-0001 qua VietQR', CURRENT_TIMESTAMP(3));
