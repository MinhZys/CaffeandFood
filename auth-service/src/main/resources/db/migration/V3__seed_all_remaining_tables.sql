-- =============================================================================
-- Migration V3: Seed Sample Data for Remaining Domain Tables
-- Ensures every single table across all functional domains has valid initial data
-- =============================================================================

-- 1. Refresh Tokens (auth module)
INSERT INTO refresh_tokens (user_id, token, expires_at, revoked, created_at)
VALUES 
(1, 'sample-admin-refresh-token-uuid-v4-9df17773', DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 30 DAY), FALSE, CURRENT_TIMESTAMP(3)),
(2, 'sample-manager-refresh-token-uuid-v4-2cb0c38f', DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 30 DAY), FALSE, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE token = VALUES(token);

-- 2. Product Images (catalog module)
INSERT INTO product_images (product_id, image_url, is_primary, display_order, created_at)
VALUES 
(1, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(2, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(3, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(4, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3)),
(5, 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80', TRUE, 1, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE image_url = VALUES(image_url);

-- 3. Suppliers (procurement module)
INSERT INTO suppliers (id, code, name, contact_person, phone, email, address, active, created_at)
VALUES 
(1, 'SUP-01', 'Công ty Cổ phần Cà phê Cao nguyên Lâm Đồng', 'Nguyễn Văn Hùng', '0903123456', 'sales@lamdongcoffee.vn', '123 Đường Hùng Vương, TP. Đà Lạt, Lâm Đồng', TRUE, CURRENT_TIMESTAMP(3)),
(2, 'SUP-02', 'Công ty Sữa Tươi Thanh Trùng Dalat Milk', 'Trần Thị Mai', '0908234567', 'contact@dalatmilk.vn', 'Khu Công Nghiệp Đơn Dương, Lâm Đồng', TRUE, CURRENT_TIMESTAMP(3)),
(3, 'SUP-03', 'Nhà phân phối Nguyên liệu Pha chế Barista Pro', 'Lê Hoàng Long', '0912345678', 'order@baristapro.vn', '789 Xa lộ Hà Nội, TP. Thủ Đức, TP. Hồ Chí Minh', TRUE, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 4. Recipes & Recipe Items (recipes module)
INSERT INTO recipes (id, product_id, name, description, yield_servings, created_at)
VALUES 
(1, 1, 'Công thức Pha Cà phê Phin Sữa Đá Cổ Điển', 'Pha phin truyền thống 25g Robusta, 25ml sữa đặc, phục vụ với đá bi', 1, CURRENT_TIMESTAMP(3)),
(2, 2, 'Công thức Cà phê Muối Cố Đô', 'Espresso chiết xuất từ hạt Robusta, lớp kem béo mặn đánh bông nhẹ từ sữa tươi', 1, CURRENT_TIMESTAMP(3)),
(3, 4, 'Công thức Caramel Macchiato Đá', 'Single shot Arabica Cầu Đất, 150ml sữa tươi Dalat Milk, 20ml syrup Caramel Monin', 1, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO recipe_items (recipe_id, ingredient_id, quantity_required, is_optional, note, created_at)
VALUES 
(1, 1, 0.025, FALSE, '25 gram hạt Robusta xay vừa cho phin', CURRENT_TIMESTAMP(3)),
(1, 4, 0.030, FALSE, '30 gram sữa đặc Ngôi Sao Phương Nam', CURRENT_TIMESTAMP(3)),
(2, 1, 0.020, FALSE, '20 gram bột cà phê', CURRENT_TIMESTAMP(3)),
(2, 3, 0.060, FALSE, '60 ml sữa tươi làm foam muối', CURRENT_TIMESTAMP(3)),
(3, 2, 0.020, FALSE, '20 gram hạt Arabica Cầu Đất', CURRENT_TIMESTAMP(3)),
(3, 3, 0.150, FALSE, '150 ml sữa tươi thanh trùng', CURRENT_TIMESTAMP(3)),
(3, 5, 0.020, FALSE, '20 ml syrup caramel Monin', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE quantity_required = VALUES(quantity_required);

-- 5. Inventory Balances (inventory module)
INSERT INTO inventory_balances (warehouse_id, ingredient_id, quantity, updated_at)
VALUES 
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
(3, 2, 8.000, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

-- 6. Purchase Receipts & Purchase Receipt Items (purchasing module)
INSERT INTO purchase_receipts (id, receipt_number, supplier_id, warehouse_id, status, total_cost, received_by_user_id, received_at, note, created_at)
VALUES 
(1, 'REC-20261118-001', 1, 1, 'COMPLETED', 15250000.00, 2, CURRENT_TIMESTAMP(3), 'Nhập kho đợt 1 hạt cà phê mộc Robusta và Arabica Cầu Đất', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE receipt_number = VALUES(receipt_number);

INSERT INTO purchase_receipt_items (id, receipt_id, ingredient_id, quantity, unit_cost, total_cost, created_at)
VALUES 
(1, 1, 1, 100.000, 85000.00, 8500000.00, CURRENT_TIMESTAMP(3)),
(2, 1, 2, 50.000, 135000.00, 6750000.00, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

-- 7. Inventory Movements (inventory tracking)
INSERT INTO inventory_movements (id, movement_code, warehouse_id, ingredient_id, movement_type, quantity, previous_balance, new_balance, reference_type, reference_id, note, created_by_user_id, created_at)
VALUES 
(1, 'MOV-20261118-001', 1, 1, 'IMPORT', 100.000, 20.500, 120.500, 'PURCHASE_RECEIPT', 1, 'Nhập kho từ phiếu mua REC-20261118-001', 2, CURRENT_TIMESTAMP(3)),
(2, 'MOV-20261118-002', 1, 2, 'IMPORT', 50.000, 35.000, 85.000, 'PURCHASE_RECEIPT', 1, 'Nhập kho từ phiếu mua REC-20261118-001', 2, CURRENT_TIMESTAMP(3)),
(3, 'MOV-20261118-003', 1, 1, 'TRANSFER', -15.000, 120.500, 105.500, 'WAREHOUSE_TRANSFER', NULL, 'Xuất chuyển kho xuống Quầy Pha chế Tầng 1', 2, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE movement_code = VALUES(movement_code);

-- 8. Promotions (marketing & discount module)
INSERT INTO promotions (id, code, title, description, discount_type, discount_value, min_order_value, max_discount_value, start_date, end_date, usage_limit, times_used, active, created_at)
VALUES 
(1, 'CHAOBANMOI', 'Chào bạn mới Caffe&Food', 'Giảm 10% cho đơn hàng đầu tiên tối thiểu từ 50.000đ', 'PERCENTAGE', 10.00, 50000.00, 30000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 1000, 1, TRUE, CURRENT_TIMESTAMP(3)),
(2, 'HAPPYHOUR', 'Khung giờ vàng 14h - 17h', 'Giảm trực tiếp 15.000đ cho đơn từ 80.000đ', 'FIXED_AMOUNT', 15000.00, 80000.00, 15000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 500, 0, TRUE, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE code = VALUES(code);

-- 9. Orders & Order Items (order processing module)
INSERT INTO orders (id, order_code, table_id, created_by_user_id, status, subtotal, discount_amount, total_amount, note, created_at)
VALUES 
(1, 'ORD-20261118-001', 1, 5, 'COMPLETED', 82000.00, 8200.00, 73800.00, 'Khách thích ít đá, ngọt vừa', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE order_code = VALUES(order_code);

INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_price, total_price, preparation_status, note, created_at)
VALUES 
(1, 1, 1, 'Cà phê Phin Sữa Đá Cổ Điển', 1, 37000.00, 37000.00, 'SERVED', 'Size L lớn', CURRENT_TIMESTAMP(3)),
(2, 1, 2, 'Cà phê Muối Cố Đô', 1, 45000.00, 45000.00, 'SERVED', 'Chuẩn vị Cố Đô ít ngọt', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE order_id = VALUES(order_id);

INSERT INTO order_item_options (id, order_item_id, option_value_id, group_name, option_name, price_delta, created_at)
VALUES 
(1, 1, 2, 'Kích cỡ', 'Size Lớn (L)', 8000.00, CURRENT_TIMESTAMP(3)),
(2, 2, 4, 'Topping thêm', 'Kem Cheese béo ngậy', 10000.00, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE group_name = VALUES(group_name);

INSERT INTO order_status_history (id, order_id, previous_status, new_status, changed_by_user_id, note, changed_at)
VALUES 
(1, 1, NULL, 'PENDING', 5, 'Khách đặt món qua mã QR tại bàn B01', CURRENT_TIMESTAMP(3)),
(2, 1, 'PENDING', 'CONFIRMED', 5, 'Nhân viên phục vụ xác nhận đơn', CURRENT_TIMESTAMP(3)),
(3, 1, 'CONFIRMED', 'PREPARING', 3, 'Barista tiếp nhận chế biến', CURRENT_TIMESTAMP(3)),
(4, 1, 'PREPARING', 'READY', 3, 'Pha chế xong, sẵn sàng ra món', CURRENT_TIMESTAMP(3)),
(5, 1, 'READY', 'COMPLETED', 5, 'Đã phục vụ tại bàn và hoàn tất', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE order_id = VALUES(order_id);

INSERT INTO order_item_status_history (id, order_item_id, previous_status, new_status, changed_by_user_id, changed_at)
VALUES 
(1, 1, NULL, 'PENDING', 5, CURRENT_TIMESTAMP(3)),
(2, 1, 'PENDING', 'PREPARING', 3, CURRENT_TIMESTAMP(3)),
(3, 1, 'PREPARING', 'SERVED', 5, CURRENT_TIMESTAMP(3)),
(4, 2, NULL, 'PENDING', 5, CURRENT_TIMESTAMP(3)),
(5, 2, 'PENDING', 'PREPARING', 3, CURRENT_TIMESTAMP(3)),
(6, 2, 'PREPARING', 'SERVED', 5, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE order_item_id = VALUES(order_item_id);

-- 10. Promotion Usages (promotion link to order)
INSERT INTO promotion_usages (id, promotion_id, order_id, discount_applied, used_at)
VALUES 
(1, 1, 1, 8200.00, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE discount_applied = VALUES(discount_applied);

-- 11. Invoices & Invoice Items (billing module)
INSERT INTO invoices (id, invoice_number, order_id, subtotal, vat_rate, vat_amount, discount_amount, total_amount, status, cashier_user_id, issued_at, created_at)
VALUES 
(1, 'INV-20261118-0001', 1, 82000.00, 8.00, 5888.00, 8200.00, 79688.00, 'PAID', 4, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE invoice_number = VALUES(invoice_number);

INSERT INTO invoice_items (id, invoice_id, product_name, quantity, unit_price, total_price, created_at)
VALUES 
(1, 1, 'Cà phê Phin Sữa Đá Cổ Điển (Size L)', 1, 37000.00, 37000.00, CURRENT_TIMESTAMP(3)),
(2, 1, 'Cà phê Muối Cố Đô (+Kem Cheese)', 1, 45000.00, 45000.00, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE product_name = VALUES(product_name);

-- 12. Payments, Payment Status History & Refunds (payment module)
INSERT INTO payments (id, invoice_id, payment_method, amount, status, transaction_ref, idempotency_key, paid_at, created_at)
VALUES 
(1, 1, 'QR_TRANSFER', 79688.00, 'SUCCESS', 'TXN-VNPAY-2026111800189', 'IDEMP-PAY-20261118-0001', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE idempotency_key = VALUES(idempotency_key);

INSERT INTO payment_status_history (id, payment_id, previous_status, new_status, reason, created_at)
VALUES 
(1, 1, 'PENDING', 'SUCCESS', 'Khách hàng quét mã VietQR/VNPAY thanh toán thành công', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE payment_id = VALUES(payment_id);

INSERT INTO refunds (id, payment_id, amount, reason, processed_by_user_id, status, created_at)
VALUES 
(1, 1, 10000.00, 'Hoàn tiền chênh lệch khuyến mãi thẻ hội viên bổ sung', 4, 'COMPLETED', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE reason = VALUES(reason);

-- 13. Daily Sales Summaries (reporting module)
INSERT INTO daily_sales_summaries (id, summary_date, total_orders, completed_orders, cancelled_orders, total_revenue, cash_revenue, qr_revenue, card_revenue, total_discount, generated_at)
VALUES 
(1, '2026-11-18', 1, 1, 0, 79688.00, 0.00, 79688.00, 0.00, 8200.00, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE total_revenue = VALUES(total_revenue);

-- 14. Audit Logs (system audit trail)
INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, ip_address, details, created_at)
VALUES 
(1, 1, 'DATABASE_SEED_COMPLETE', 'DATABASE', 1, '127.0.0.1', 'Hoàn tất khởi tạo và đồng bộ dữ liệu mẫu cho toàn bộ 35 bảng nghiệp vụ trong caffe_food_db', CURRENT_TIMESTAMP(3)),
(2, 4, 'INVOICE_CHECKOUT', 'INVOICES', 1, '192.168.1.104', 'Thu ngân hoàn tất thanh toán hóa đơn INV-20261118-0001 qua VietQR', CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE action = VALUES(action);
