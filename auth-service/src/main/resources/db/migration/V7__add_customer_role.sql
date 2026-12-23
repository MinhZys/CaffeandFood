-- Ensure CUSTOMER role exists in roles table
INSERT IGNORE INTO roles (name, description)
VALUES ('CUSTOMER', 'Khách hàng đặt món và theo dõi đơn hàng');
