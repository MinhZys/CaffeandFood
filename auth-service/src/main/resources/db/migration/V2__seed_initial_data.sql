-- =============================================================================
-- V2__seed_initial_data.sql
-- Seed initial data for Caffe&Food Microservices
-- =============================================================================

-- 1. Roles
INSERT IGNORE INTO roles (id, name, description) VALUES
(1, 'ADMIN', 'Quản trị viên toàn quyền hệ thống'),
(2, 'MANAGER', 'Quản lý vận hành quán'),
(3, 'STAFF', 'Nhân viên phục vụ bàn'),
(4, 'KITCHEN', 'Nhân viên bếp & pha chế'),
(5, 'CASHIER', 'Nhân viên thu ngân');

-- 2. Initial Users (Passwords encrypted with BCrypt for "password123")
INSERT IGNORE INTO users (id, username, password_hash, full_name, role, email, active) VALUES
(1, 'admin', '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2', 'Nguyễn Văn Quản Trị', 'ADMIN', 'admin@caffefood.vn', 1),
(2, 'manager', '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2', 'Trần Thị Mỹ Hoa', 'MANAGER', 'hoa.tran@caffefood.vn', 1),
(3, 'barista', '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2', 'Lê Anh Tuấn', 'KITCHEN', 'tuan.barista@caffefood.vn', 1),
(4, 'cashier', '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2', 'Phạm Ngọc Lan', 'CASHIER', 'lan.cashier@caffefood.vn', 1),
(5, 'staff', '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2', 'Hoàng Tiến Dũng', 'STAFF', 'dung.staff@caffefood.vn', 1);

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

-- 8. Product Option Groups & Values
INSERT IGNORE INTO product_option_groups (id, product_id, name, is_required, allow_multiple, min_selections, max_selections) VALUES
(1, 1, 'Kích cỡ', 1, 0, 1, 1),
(2, 1, 'Topping thêm', 0, 1, 0, 3),
(3, 2, 'Kích cỡ', 1, 0, 1, 1),
(4, 4, 'Kích cỡ', 1, 0, 1, 1);

INSERT IGNORE INTO product_option_values (id, option_group_id, name, price_delta, is_default, display_order) VALUES
(1, 1, 'Size Vừa (M)', 0.00, 1, 1),
(2, 1, 'Size Lớn (L)', 8000.00, 0, 2),
(3, 2, 'Thêm Shot Espresso', 12000.00, 0, 1),
(4, 2, 'Kem Cheese béo ngậy', 10000.00, 0, 2),
(5, 3, 'Size Vừa (M)', 0.00, 1, 1),
(6, 3, 'Size Lớn (L)', 8000.00, 0, 2),
(7, 4, 'Size Vừa (M)', 0.00, 1, 1),
(8, 4, 'Size Lớn (L)', 10000.00, 0, 2);

-- 9. Sample Ingredients
INSERT IGNORE INTO ingredients (id, sku, name, uom_id, category, minimum_stock, cost_per_unit, active) VALUES
(1, 'ING-CF-01', 'Hạt cà phê Robusta Lâm Đồng', 1, 'Cà phê', 10.000, 140000.00, 1),
(2, 'ING-CF-02', 'Hạt cà phê Arabica Cầu Đất', 1, 'Cà phê', 8.000, 260000.00, 1),
(3, 'ING-MK-01', 'Sữa tươi thanh trùng Dalat Milk', 3, 'Sữa & Kem', 15.000, 34000.00, 1),
(4, 'ING-MK-02', 'Sữa đặc Ngôi Sao Phương Nam', 5, 'Sữa & Kem', 20.000, 22000.00, 1),
(5, 'ING-SY-01', 'Syrup Caramel Monin Pháp', 5, 'Syrup & Sốt', 5.000, 210000.00, 1),
(6, 'ING-TE-01', 'Trà Earl Grey thượng hạng', 5, 'Trà', 4.000, 180000.00, 1);
