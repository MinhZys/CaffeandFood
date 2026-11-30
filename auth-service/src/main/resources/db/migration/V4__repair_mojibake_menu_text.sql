SET NAMES utf8mb4;

UPDATE products
SET name = CASE id
        WHEN 2 THEN 'Cà phê Muối Cố Đô'
        WHEN 3 THEN 'Bạc Xỉu Ba Tầng Hạnh Nhân'
        WHEN 4 THEN 'Caramel Macchiato Đá'
        WHEN 5 THEN 'Cappuccino Art Nóng'
        WHEN 6 THEN 'Trà Đào Cam Sả Mật Ong'
        WHEN 7 THEN 'Cold Brew Hibiscus Cam Đỏ'
        WHEN 8 THEN 'Croissant Bơ Pháp Nướng Giòn'
        WHEN 9 THEN 'Bánh Mì Sourdough Bò Nướng Phô Mai'
    END
WHERE id BETWEEN 2 AND 9
  AND (
      LOCATE('C383', HEX(name)) > 0
      OR LOCATE('C384', HEX(name)) > 0
      OR LOCATE('C386', HEX(name)) > 0
      OR LOCATE('C3A1C2BB', HEX(name)) > 0
  );

UPDATE products
SET description = CASE id
        WHEN 2 THEN 'Vị đắng đượm của cà phê phin kết hợp lớp kem muối bồng bềnh mằn mặn đặc trưng.'
        WHEN 3 THEN 'Sữa tươi thanh trùng, sữa đặc ngậy thơm và lớp cà phê bọt mịn điểm xuyết hạnh nhân.'
        WHEN 4 THEN 'Double shot Espresso thượng hạng, sữa yến mạch và sốt caramel cháy ngọt ngào.'
        WHEN 5 THEN 'Espresso đậm đà cùng lớp bọt sữa đánh bông mịn màng vẽ họa tiết latte art thủ công.'
        WHEN 6 THEN 'Trà Earl Grey hảo hạng ủ lạnh, hương sả tươi, cam vàng tươi mọng và đào giòn.'
        WHEN 7 THEN 'Cà phê ủ lạnh 18 giờ kết hợp hoa atiso đỏ chua dịu thanh mát giải nhiệt.'
        WHEN 8 THEN 'Bánh sừng bò nướng mới mỗi sáng từ bơ Isigny Pháp, từng lớp vỏ xốp giòn rụm.'
        WHEN 9 THEN 'Bánh men tự nhiên kẹp thịt bò áp chảo, phô mai Cheddar và dưa chuột ngâm chua.'
    END
WHERE id BETWEEN 2 AND 9
  AND (
      LOCATE('C383', HEX(description)) > 0
      OR LOCATE('C384', HEX(description)) > 0
      OR LOCATE('C386', HEX(description)) > 0
      OR LOCATE('C3A1C2BB', HEX(description)) > 0
  );

UPDATE categories
SET name = CASE id
        WHEN 4 THEN 'Bánh ngọt & Tráng miệng'
        WHEN 5 THEN 'Món ăn nhẹ & Brunch'
    END
WHERE id IN (4, 5)
  AND (
      LOCATE('C383', HEX(name)) > 0
      OR LOCATE('C384', HEX(name)) > 0
      OR LOCATE('C386', HEX(name)) > 0
      OR LOCATE('C3A1C2BB', HEX(name)) > 0
  );

UPDATE categories
SET description = CASE id
        WHEN 1 THEN 'Hương vị cà phê phin đậm đà phong vị Việt'
        WHEN 2 THEN 'Cà phê pha máy chuẩn gu hiện đại'
        WHEN 4 THEN 'Bánh nướng bơ Pháp thơm lừng mỗi sáng'
        WHEN 5 THEN 'Món ăn tiện lợi tràn đầy năng lượng'
    END
WHERE id IN (1, 2, 4, 5)
  AND (
      LOCATE('C383', HEX(description)) > 0
      OR LOCATE('C384', HEX(description)) > 0
      OR LOCATE('C386', HEX(description)) > 0
      OR LOCATE('C3A1C2BB', HEX(description)) > 0
  );
