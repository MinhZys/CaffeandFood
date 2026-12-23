-- Repair UTF-8 mojibake in dining_tables, orders, order_items, order_item_options, order_status_history, invoice_items

UPDATE dining_tables SET name = 'Bàn 01 (Cửa sổ)' WHERE table_number = 'B01';
UPDATE dining_tables SET name = 'Bàn 02 (Trung tâm)' WHERE table_number = 'B02';
UPDATE dining_tables SET name = 'Bàn 03 (Sofa góc)' WHERE table_number = 'B03';
UPDATE dining_tables SET name = 'Bàn 04 (Gần Bar)' WHERE table_number = 'B04';
UPDATE dining_tables SET name = 'Bàn 05 (Tầng lửng)' WHERE table_number = 'B05';
UPDATE dining_tables SET name = 'Bàn 06 (Ban công T2)' WHERE table_number = 'B06';
UPDATE dining_tables SET name = 'Bàn 07 (Văn phòng T2)' WHERE table_number = 'B07';
UPDATE dining_tables SET name = 'Bàn 08 (Sân vườn)' WHERE table_number = 'B08';

UPDATE orders SET note = 'Khách thích ít đá, ngọt vừa' WHERE order_code = 'ORD-20261118-001';

UPDATE order_items SET product_name = 'Cà phê Phin Sữa Đá Cổ Điển', note = 'Size L lớn' WHERE id = 1;
UPDATE order_items SET product_name = 'Cà phê Muối Cố Đô', note = 'Chuẩn vị Cố Đô ít ngọt' WHERE id = 2;
UPDATE order_items SET product_name = 'Cà Phê Sáng' WHERE id = 3;

UPDATE order_item_options SET group_name = 'Kích cỡ', option_name = 'Size Lớn (L)' WHERE id = 1;
UPDATE order_item_options SET group_name = 'Topping thêm', option_name = 'Kem Cheese béo ngậy' WHERE id = 2;

UPDATE order_status_history SET note = 'Khách đặt món qua mã QR tại bàn B01' WHERE id = 1;
UPDATE order_status_history SET note = 'Nhân viên phục vụ xác nhận đơn' WHERE id = 2;
UPDATE order_status_history SET note = 'Barista tiếp nhận chế biến' WHERE id = 3;
UPDATE order_status_history SET note = 'Pha chế xong, sẵn sàng ra món' WHERE id = 4;
UPDATE order_status_history SET note = 'Đã phục vụ tại bàn và hoàn tất' WHERE id = 5;

UPDATE invoice_items SET product_name = 'Cà phê Phin Sữa Đá Cổ Điển' WHERE invoice_id = 1 AND product_name LIKE 'C%Phin%';
UPDATE invoice_items SET product_name = 'Cà phê Muối Cố Đô' WHERE invoice_id = 1 AND product_name LIKE 'C%Mu%';
