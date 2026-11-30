UPDATE users
SET full_name = CASE username
        WHEN 'admin' THEN 'Nguyễn Văn Quản Trị'
        WHEN 'manager' THEN 'Trần Thị Mỹ Hoa'
        WHEN 'barista' THEN 'Lê Anh Tuấn'
        WHEN 'cashier' THEN 'Phạm Ngọc Lan'
        WHEN 'staff' THEN 'Hoàng Tiến Dũng'
    END
WHERE username IN ('admin', 'manager', 'barista', 'cashier', 'staff');
