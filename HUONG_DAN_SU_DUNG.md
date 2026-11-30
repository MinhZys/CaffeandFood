# 📖 HƯỚNG DẪN KHỞI CHẠY, SỬ DỤNG VÀ GIẢI THÍCH CHỨC NĂNG HỆ THỐNG CAFFE&FOOD

Hệ thống **Caffe&Food** là nền tảng quản trị quán cà phê và ẩm thực toàn diện, được thiết kế theo kiến trúc **Microservices** hiện đại, kết hợp giữa **Java 21 / Spring Boot 3**, **MySQL 8.0**, **React 18 / TypeScript / Vite / Tailwind CSS**, và **Docker Compose**.

---

## MỤC LỤC
1. [Yêu cầu môi trường & Cài đặt ban đầu](#1-yêu-cầu-môi-trường--cài-đặt-ban-đầu)
2. [Hướng dẫn chạy dự án](#2-hướng-dẫn-chạy-dự-án)
   - [Cách 1: Chạy phát triển (Local Development)](#cách-1-chạy-phát-triển-local-development---khuyến-nghị)
   - [Cách 2: Chạy toàn bộ bằng Docker Compose](#cách-2-chạy-toàn-bộ-bằng-docker-compose)
3. [Tài khoản & Dữ liệu mẫu ban đầu](#3-tài-khoản--dữ-liệu-mẫu-ban-đầu)
4. [Giải thích kiến trúc và từng chức năng chi tiết](#4-giải-thích-kiến-trúc-và-từng-chức-năng-chi-tiết)
   - [4.1. Kiến trúc Microservices Backend (8 Services)](#41-kiến-trúc-microservices-backend-8-services)
   - [4.2. Cấu trúc Cơ sở dữ liệu CaffeFood (35 Bảng nghiệp vụ)](#42-cấu-trúc-cơ-sở-dữ-liệu-caffe_food_db-35-bảng-nghiệp-vụ)
   - [4.3. Các phân hệ Frontend (7 Khu vực nghiệp vụ)](#43-các-phân-hệ-frontend-7-khu-vực-nghiệp-vụ)
5. [Hướng dẫn sử dụng theo quy trình thực tế (End-to-End Workflow)](#5-hướng-dẫn-sử-dụng-theo-quy-trình-thực-tế-end-to-end-workflow)
6. [Các lệnh kiểm tra & Xử lý sự cố thường gặp](#6-các-lệnh-kiểm-tra--xử-lý-sự-cố-thường-gặp)

---

## 1. Yêu cầu môi trường & Cài đặt ban đầu

Để chạy được đầy đủ hệ thống trên máy tính của bạn, cần có:
- **Java Development Kit (JDK) 21 LTS** (Khuyến nghị Oracle OpenJDK 21 hoặc Eclipse Temurin 21). Kiểm tra bằng: `java -version`.
- **Node.js 18+** hoặc **20+** và **npm**. Kiểm tra bằng: `node -v` và `npm -v`.
- **Docker Desktop** (bật WSL2 engine trên Windows) để khởi chạy MySQL và các container.
- Mỗi backend service đã tích hợp sẵn Maven Wrapper (`mvnw` / `mvnw.cmd`), bạn **không cần cài đặt Maven toàn cục**.

### Cấu hình biến môi trường (`.env`)
Tại thư mục gốc `d:\CaffeAndFood`, file `.env` đã được thiết lập sẵn các thông số chuẩn:
```env
# Database Credentials
MYSQL_ROOT_PASSWORD=root_password_secret_123
MYSQL_DATABASE=caffe_food_db
MYSQL_USER=caffefood_user
MYSQL_PASSWORD=caffefood_password_123
MYSQL_PORT=3306

# Host kết nối khi chạy cục bộ
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=caffe_food_db
DB_USERNAME=caffefood_user
DB_PASSWORD=caffefood_password_123

# JWT Security
JWT_SECRET=caffefood_super_secret_jwt_key_with_at_least_256_bits_length_secure_token_12345
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_EXPIRATION_MS=2592000000
```

---

## 2. Hướng dẫn chạy dự án

### Cách 1: Chạy phát triển (Local Development - Khuyến nghị)

#### Bước 1: Khởi động cơ sở dữ liệu MySQL bằng Docker
Mở PowerShell hoặc Command Prompt tại thư mục gốc `d:\CaffeAndFood`:
```powershell
# Chạy container MySQL ở chế độ nền
docker compose up -d mysql
```
Đợi khoảng 10-15 giây để MySQL sẵn sàng (trạng thái `healthy`).

#### Bước 2: Khởi động các Backend Microservices (theo thứ tự)
Mỗi service được chạy trên một cửa sổ Terminal riêng:

1. **Service Discovery (Eureka Server) — Cổng 8761:**
   ```powershell
   cd d:\CaffeAndFood\service-discovery
   .\mvnw.cmd spring-boot:run
   ```
   *Dashboard Eureka:* `http://localhost:8761`

2. **API Gateway — Cổng 8080:**
   ```powershell
   cd d:\CaffeAndFood\api-gateway
   .\mvnw.cmd spring-boot:run
   ```
   *Health check:* `http://localhost:8080/actuator/health`

3. **Auth Service (Chạy Flyway Migration Owner) — Cổng 8081:**
   ```powershell
   cd d:\CaffeAndFood\auth-service
   .\mvnw.cmd spring-boot:run
   ```

4. **Khởi động các dịch vụ nghiệp vụ còn lại (Mở các terminal độc lập):**
   - **Menu Service (8082):** `cd d:\CaffeAndFood\menu-service; .\mvnw.cmd spring-boot:run`
   - **Order Service (8083):** `cd d:\CaffeAndFood\order-service; .\mvnw.cmd spring-boot:run`
   - **Payment Service (8084):** `cd d:\CaffeAndFood\payment-service; .\mvnw.cmd spring-boot:run`
   - **Inventory Service (8085):** `cd d:\CaffeAndFood\inventory-service; .\mvnw.cmd spring-boot:run`
   - **Report Service (8086):** `cd d:\CaffeAndFood\report-service; .\mvnw.cmd spring-boot:run`

> **Mẹo nhanh cho Windows:** Bạn có thể chạy file tiện ích `scripts\start-dev.cmd` để tự động kiểm tra `.env` và bật MySQL nhanh chóng.

#### Bước 3: Khởi động giao diện Frontend React
Mở terminal tại thư mục `frontend`:
```powershell
cd d:\CaffeAndFood\frontend
npm run dev
```
Truy cập ứng dụng tại: **`http://localhost:5173`**

---

### Cách 2: Chạy toàn bộ bằng Docker Compose
Nếu muốn khởi chạy toàn bộ hệ thống (MySQL + 8 Services + Frontend) đồng thời trong môi trường Container hóa:
```powershell
cd d:\CaffeAndFood
docker compose up --build
```
Dừng hệ thống:
```powershell
docker compose down
```

---

## 3. Tài khoản & Dữ liệu mẫu ban đầu

Hệ thống đã nạp sẵn 5 tài khoản mẫu đại diện cho 5 vai trò nghiệp vụ (Mật khẩu mặc định: `Password@123`):

| Username | Vai trò | Họ và tên | Chức năng chính |
| :--- | :--- | :--- | :--- |
| **`admin`** | `ADMIN` | Quản trị viên hệ thống | Toàn quyền cấu hình, tài khoản, danh mục, báo cáo |
| **`manager`** | `MANAGER` | Quản lý cửa hàng | Quản lý bàn, kho hàng, nhập nguyên liệu, chiết khấu |
| **`barista`** | `KITCHEN` | Trưởng quầy Barista | Màn hình KDS bếp: tiếp nhận chế biến, báo món sẵn sàng |
| **`cashier`** | `CASHIER` | Thu ngân ca sáng | Màn hình POS: in hóa đơn, nhận thanh toán VietQR/tiền mặt |
| **`staff`** | `STAFF` | Nhân viên phục vụ bàn | Xem bàn, tạo đơn tại bàn, hỗ trợ khách gọi món |

---

## 4. Giải thích kiến trúc và từng chức năng chi tiết

### 4.1. Kiến trúc Microservices Backend (8 Services)

```
                    ┌─────────────────────────┐
                    │    Frontend React SPA   │
                    │   (Port 5173 / Mobile)  │
                    └────────────┬────────────┘
                                 │ HTTP/REST
                                 ▼
                    ┌─────────────────────────┐
                    │       API GATEWAY       │
                    │       (Port 8080)       │
                    └───────┬───────────┬─────┘
    Service Discovery       │           │
    (Eureka: 8761) ◄────────┤           │
                            ▼           ▼
        ┌───────────────────────┐   ┌───────────────────────┐
        │     auth-service      │   │     menu-service      │
        │      (Port 8081)      │   │      (Port 8082)      │
        └───────────────────────┘   └───────────────────────┘
        ┌───────────────────────┐   ┌───────────────────────┐
        │     order-service     │   │    payment-service    │
        │      (Port 8083)      │   │      (Port 8084)      │
        └───────────────────────┘   └───────────────────────┘
        ┌───────────────────────┐   ┌───────────────────────┐
        │   inventory-service   │   │    report-service     │
        │      (Port 8085)      │   │      (Port 8086)      │
        └───────────────────────┘   └───────────────────────┘
                            │           │
                            ▼           ▼
                    ┌─────────────────────────┐
                    │  Shared MySQL Database  │
                    │     (caffe_food_db)     │
                    └─────────────────────────┘
```

1. **`service-discovery` (Netflix Eureka Server - 8761):**
   - Đóng vai trò tổng đài danh bạ dịch vụ. Khi các microservices khởi động, chúng tự đăng ký IP/Port với Eureka.
   - Giúp API Gateway tự động cân bằng tải và phân phối request mà không cần gán cứng IP từng service.
2. **`api-gateway` (Spring Cloud Gateway - 8080):**
   - Điểm chạm (Entry point) duy nhất cho ứng dụng Frontend.
   - Tự động điều hướng:
     - `/api/auth/**` ➔ `auth-service`
     - `/api/menu/**` ➔ `menu-service`
     - `/api/orders/**` ➔ `order-service`
     - `/api/payments/**` ➔ `payment-service`
     - `/api/inventory/**` ➔ `inventory-service`
     - `/api/reports/**` ➔ `report-service`
   - Cấu hình sẵn CORS cho phép Frontend truy cập mượt mà.
3. **`auth-service` (8081):**
   - Đăng nhập, cấp phát JWT Access Token và Refresh Token.
   - **Đặc biệt:** Là **Flyway Migration Owner** duy nhất, chịu trách nhiệm tự động tạo cấu trúc bảng (`V1`), nạp dữ liệu nền (`V2`) và nạp dữ liệu kiểm thử mẫu (`V3`).
4. **`menu-service` (8082):**
   - Quản lý cây danh mục đồ uống & thức ăn, danh sách món, giá bán, giá vốn.
   - Quản lý nhóm tùy chọn (Size M/L, độ ngọt, mức đá, topping kem cheese, shot espresso...).
5. **`order-service` (8083):**
   - Quản lý trạng thái bàn ăn (Trống, Đang có khách, Đã đặt, Bảo trì).
   - Quản lý mã QR Token riêng biệt của từng bàn giúp khách tự quét mã gọi món.
   - Tiếp nhận đơn hàng, xử lý trạng thái theo thời gian thực: `PENDING` ➔ `CONFIRMED` ➔ `PREPARING` ➔ `READY` ➔ `SERVED` ➔ `COMPLETED`.
   - Lưu trữ lịch sử thay đổi trạng thái đơn (`order_status_history`).
6. **`payment-service` (8084):**
   - Xuất hóa đơn tính tiền (`invoices`), tính thuế VAT và giảm giá khuyến mãi.
   - Xử lý các phương thức thanh toán: `CASH` (tiền mặt), `QR_TRANSFER` (VietQR/VNPAY), `CARD` (thẻ POS), `E_WALLET` (ví điện tử).
   - Đảm bảo an toàn giao dịch với cơ chế `idempotency_key` tránh bị trừ tiền 2 lần.
   - Hỗ trợ xử lý hoàn tiền (`refunds`) khi có sự cố đổi trả món.
7. **`inventory-service` (8085):**
   - Quản lý đơn vị tính (`units_of_measure`) và danh mục nguyên vật liệu (`ingredients`).
   - Quản lý tồn kho theo từng kho hàng (`warehouses`): Kho tổng, Quầy pha chế T1, Quầy pha chế T2.
   - Định nghĩa công thức đồ uống (`recipes`) chi tiết tới từng gram bột cà phê, mililit sữa tươi.
   - Quản lý nhà cung cấp (`suppliers`) và phiếu nhập kho (`purchase_receipts`).
   - Theo dõi lịch sử biến động kho (`inventory_movements`) chi tiết từng giao dịch.
8. **`report-service` (8086):**
   - Tổng hợp báo cáo doanh thu theo ngày (`daily_sales_summaries`).
   - Phân tích cơ cấu doanh thu theo tiền mặt, chuyển khoản QR, thẻ.
   - Ghi vết kiểm toán hệ thống (`audit_logs`) phục vụ bảo mật và truy vết hoạt động nhân viên.

---

### 4.2. Cấu trúc Cơ sở dữ liệu `caffe_food_db` (35 Bảng nghiệp vụ)

Toàn bộ 35 bảng đã được phân rã khoa học, có quan hệ ràng buộc toàn vẹn khóa ngoại (FK) và đều có dữ liệu mẫu:
1. **Phân hệ Tài khoản:** `roles`, `users`, `user_roles`, `refresh_tokens`.
2. **Phân hệ Sản phẩm & Menu:** `categories`, `products`, `product_images`, `product_option_groups`, `product_option_values`.
3. **Phân hệ Bàn & QR Code:** `dining_tables`, `table_qr_tokens`.
4. **Phân hệ Đặt món:** `orders`, `order_items`, `order_item_options`, `order_status_history`, `order_item_status_history`.
5. **Phân hệ Hóa đơn & Thanh toán:** `invoices`, `invoice_items`, `payments`, `payment_status_history`, `refunds`.
6. **Phân hệ Quản lý Kho:** `units_of_measure`, `ingredients`, `warehouses`, `inventory_balances`, `inventory_movements`.
7. **Phân hệ Công thức & Thu mua:** `recipes`, `recipe_items`, `suppliers`, `purchase_receipts`, `purchase_receipt_items`.
8. **Phân hệ Khuyến mãi & Báo cáo:** `promotions`, `promotion_usages`, `daily_sales_summaries`, `audit_logs`.

---

### 4.3. Các phân hệ Frontend (7 Khu vực nghiệp vụ)

Ứng dụng Frontend tại cổng `5173` được thiết kế theo phong cách **Modern Premium Café Dashboard** với bảng màu cao cấp: Kem (#F8F5EF), Espresso (#3A241B), Terracotta (#C86B43), Sage (#557A61):
- **1. Customer Ordering Portal (`/order`, `/menu`):** Giao diện thân thiện cho khách hàng trên điện thoại hoặc tablet tại bàn. Xem hình ảnh món, lọc theo nhóm đồ uống, chọn topping, tùy chỉnh độ ngọt/đá, xem giỏ hàng và gửi gọi món.
- **2. Table & Staff Management (`/staff`):** Sơ đồ bàn hiển thị trực quan theo tầng (Tầng 1, Tầng 2). Nhân viên theo dõi nhanh bàn nào đang trống (màu xanh Sage), bàn nào đang có khách (màu Terracotta), mở bàn và tạo đơn nhanh.
- **3. Kitchen Display System - KDS (`/kitchen`):** Dành riêng cho Barista và Bếp. Đơn hàng mới lập tức hiển thị dưới dạng thẻ Kanban. Bếp nhấn chuyển trạng thái: *Đang pha chế* ➔ *Đã xong (Sẵn sàng phục vụ)* có hiệu ứng âm thanh và thông báo.
- **4. Cashier POS (`/cashier`):** Giao diện tính tiền tốc độ cao cho thu ngân. Chọn bàn ➔ Xem chi tiết các món đã gọi ➔ Áp mã giảm giá ➔ Tạo mã VietQR động để khách quét thanh toán tức thì ➔ In hóa đơn.
- **5. Inventory Management (`/inventory`):** Bảng theo dõi số lượng tồn kho theo thời gian thực. Cảnh báo đỏ khi nguyên liệu xuống dưới mức tồn tối thiểu (`minimum_stock`). Tạo phiếu nhập hàng nhà cung cấp.
- **6. Reports & Analytics (`/reports`):** Biểu đồ doanh thu Recharts trực quan, theo dõi sản phẩm bán chạy nhất (Top sellers), so sánh doanh thu theo ca làm việc hoặc theo ngày.
- **7. Admin Settings (`/admin`):** Quản lý nhân viên, phân quyền hạn, bật/tắt món trên menu, tạo chiến dịch khuyến mãi (Voucher / Giờ vàng).

---

## 5. Hướng dẫn sử dụng theo quy trình thực tế (End-to-End Workflow)

Dưới đây là kịch bản vận hành thực tế của một đơn hàng trong quán cà phê:

```mermaid
sequenceDiagram
    autonumber
    actor C as Khách hàng
    actor S as Nhân viên bàn
    actor B as Barista / Bếp
    actor K as Thu ngân
    participant DB as Hệ thống & Database

    C->>S: Ngồi vào Bàn B01 (quét mã QR)
    S->>DB: Mở bàn B01 -> Chọn Cà phê Phin Sữa Đá (Size L) & Cà phê Muối
    DB-->>B: Thông báo đơn hàng mới ORD-20261118-001 (PENDING)
    B->>DB: Nhận đơn -> Bắt đầu pha chế (PREPARING)
    B->>DB: Pha chế xong -> Báo sẵn sàng (READY)
    S->>C: Bưng đồ uống ra bàn (SERVED)
    C->>K: Yêu cầu tính tiền
    K->>DB: Tạo hóa đơn INV-20261118-0001 (Áp mã CHAOBANMOI giảm 10%)
    K->>C: Xuất mã VietQR chuyển khoản
    C->>K: Chuyển khoản thành công (79.688đ)
    K->>DB: Xác nhận thanh toán (SUCCESS) -> Bàn B01 trở về AVAILABLE
    DB->>DB: Tự động trừ kho nguyên vật liệu theo công thức & ghi nhật ký doanh thu
```

1. **Khách đến quán:** Khách ngồi tại Bàn 01 (Cửa sổ). Nhân viên mở phân hệ **Staff** (`/staff`), chọn Bàn 01. Trạng thái bàn tự động chuyển từ `AVAILABLE` sang `OCCUPIED`.
2. **Gọi món:** Chọn món *Cà phê Phin Sữa Đá Cổ Điển*, chọn biến thể *Size Lớn (L)*, thêm món *Cà phê Muối Cố Đô*. Bấm nút **"Gửi đơn xuống Bếp"**.
3. **Tiếp nhận & Pha chế:** Màn hình **Kitchen** (`/kitchen`) của Barista lập tức nhận thẻ đơn hàng với trạng thái `PENDING`. Barista bấm **"Bắt đầu làm"** (trạng thái chuyển `PREPARING`).
4. **Ra món:** Khi làm xong, Barista bấm **"Sẵn sàng"** (`READY`). Nhân viên phục vụ nhận thông báo, mang đồ uống ra bàn cho khách và đánh dấu `SERVED`.
5. **Thanh toán:** Khách gọi tính tiền, thu ngân mở phân hệ **Cashier** (`/cashier`), chọn Bàn 01:
   - Hệ thống hiển thị bảng tính tiền: Tổng phụ 82.000đ.
   - Nhập mã ưu đãi `CHAOBANMOI`: Giảm 8.200đ.
   - Thuế VAT 8%: 5.888đ.
   - Tổng cộng cần thanh toán: **79.688đ**.
   - Khách quét mã VietQR ngân hàng. Thu ngân bấm **"Xác nhận thanh toán"**.
   - Hóa đơn chuyển trạng thái `PAID`, Bàn B01 tự động giải phóng về `AVAILABLE`.
6. **Hệ thống tự động xử lý ngầm:**
   - Trừ tồn kho nguyên liệu cà phê Robusta, sữa tươi thanh trùng theo đúng định lượng cấu hình trong `recipes`.
   - Cập nhật số liệu vào bảng tổng kết doanh thu ngày `daily_sales_summaries`.
   - Ghi vết hành động thanh toán vào `audit_logs`.

---

## 6. Các lệnh kiểm tra & Xử lý sự cố thường gặp

### Kiểm tra container MySQL
```powershell
docker ps
# Kiểm tra số lượng bản ghi trong database:
docker exec caffefood-mysql mysql -ucaffefood_user -pcaffefood_password_123 -e "USE caffe_food_db; SELECT count(*) FROM orders;"
```

### Chạy lại toàn bộ bài kiểm tra tự động (Unit / Integration Tests)
Để xác nhận mọi service hoạt động hoàn hảo với database:
```powershell
# Kiểm tra auth-service
cd d:\CaffeAndFood\auth-service; .\mvnw.cmd test

# Kiểm tra menu-service
cd d:\CaffeAndFood\menu-service; .\mvnw.cmd test

# Kiểm tra order-service
cd d:\CaffeAndFood\order-service; .\mvnw.cmd test

# Kiểm tra payment-service
cd d:\CaffeAndFood\payment-service; .\mvnw.cmd test

# Kiểm tra inventory-service
cd d:\CaffeAndFood\inventory-service; .\mvnw.cmd test

# Kiểm tra report-service
cd d:\CaffeAndFood\report-service; .\mvnw.cmd test

# Kiểm tra frontend
cd d:\CaffeAndFood\frontend; npm run build
```

### Xử lý sự cố cổng bị chiếm dụng (Port Conflict)
Nếu gặp lỗi cổng 8080, 8761 hoặc 3306 đã có ứng dụng khác sử dụng:
- Tìm tiến trình đang chiếm cổng (ví dụ cổng 8080):
  ```powershell
  netstat -ano | findstr :8080
  ```
- Dừng tiến trình xung đột:
  ```powershell
  taskkill /PID <PID_NUMBER> /F
  ```
- Hoặc thay đổi port tương ứng trong file `application.yml` của service đó.

---
*Tài liệu được tạo và kiểm thử tự động, đồng bộ trực tiếp với cơ sở dữ liệu `caffe_food_db`.*
