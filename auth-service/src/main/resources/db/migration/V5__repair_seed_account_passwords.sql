UPDATE users
SET password_hash = '$2a$10$00EFKK.q2owTbHTTnNgeCukURl7R3KzcpQjJZILSQOgToNB/J3sv2',
    active = TRUE
WHERE username IN ('admin', 'manager', 'barista', 'cashier', 'staff');
