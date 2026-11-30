# Giải thích API Gateway và AuthController

Tài liệu này giải thích hai phần:

1. Thư mục `api-gateway`: nhận request từ frontend và chuyển tới backend phù hợp.
2. `AuthController`: nhận các request đăng nhập, đăng xuất và kiểm tra trạng thái Auth Service.

## 1. Bức tranh tổng quan

Frontend không cần biết từng backend chạy ở địa chỉ nào. Frontend gửi request tới API Gateway ở cổng `8080`. Gateway dựa trên đường dẫn request và thông tin từ Eureka để chuyển request tới service cần xử lý.

Ví dụ khi đăng nhập:

```text
Frontend
  -> API Gateway (localhost:8080)
  -> Auth Service (localhost:8081)
  -> AuthController
  -> AuthService kiểm tra thông tin đăng nhập
  -> Kết quả trả ngược về frontend
```

Gateway chủ yếu làm nhiệm vụ **định tuyến request**. Nghiệp vụ kiểm tra username, mật khẩu và tạo JWT nằm ở Auth Service.

## 2. Các thành phần trong `api-gateway`

### `ApiGatewayApplication.java`

Đây là điểm bắt đầu của API Gateway. Phương thức `main` khởi động ứng dụng Spring Boot. Annotation `@EnableDiscoveryClient` cho phép Gateway tìm các backend service thông qua Eureka.

### `GatewayConfig.java`

Đây là bản đồ định tuyến. Mỗi route ghép một nhóm URL với một service:

| Đường dẫn request | Service nhận request |
|---|---|
| `/api/auth/**` | `auth-service` |
| `/api/menu/**`, `/api/categories/**` | `menu-service` |
| `/api/orders/**`, `/api/tables/**` | `order-service` |
| `/api/payments/**`, `/api/invoices/**` | `payment-service` |
| `/api/inventory/**`, `/api/ingredients/**` | `inventory-service` |
| `/api/reports/**` | `report-service` |

Ví dụ, request tới `/api/auth/login` khớp với `/api/auth/**`, nên được chuyển đến `auth-service`.

`lb://auth-service` có thể hiểu là: “tìm service tên `auth-service` trong Eureka rồi chuyển request đến đó”. Gateway không cần ghi cứng địa chỉ IP của service.

### `CorsConfig.java`

Trình duyệt có quy tắc bảo mật ngăn một website tùy ý gọi API trên website khác. CORS là cấu hình cho phép những website cụ thể được gọi backend.

Trong dự án, Gateway đọc danh sách nguồn được phép từ `app.cors.allowed-origins`; giá trị mặc định là `http://localhost:5173`, thường là frontend khi chạy phát triển. Cấu hình cũng cho phép các phương thức HTTP `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`.

Nếu frontend chạy ở địa chỉ hoặc cổng khác, cần cập nhật nguồn được phép trong cấu hình CORS.

### `src/main/resources/application.yml`

Các thiết lập chính:

- `server.port: 8080`: Gateway lắng nghe ở cổng 8080.
- `spring.application.name: api-gateway`: tên ứng dụng.
- `eureka.client.service-url.defaultZone`: địa chỉ Eureka. Nếu không đặt biến môi trường, mặc định là `http://localhost:8761/eureka/`.
- `app.cors.allowed-origins`: địa chỉ frontend được phép gọi API.
- `management.endpoints`: bật các endpoint quản trị/kiểm tra như health và thông tin route Gateway.
- `DedupeResponseHeader`: tránh trả lặp một số header CORS khi có nhiều lớp cấu hình cùng thêm header.

### `pom.xml`

Đây là file Maven mô tả cách build Gateway và những thư viện cần dùng:

- Java 21 và Spring Boot 3.4.1.
- Spring Cloud Gateway để tiếp nhận và định tuyến request.
- Eureka Client để tìm các service.
- Actuator để cung cấp endpoint kiểm tra ứng dụng.
- Spring Boot Test cho kiểm thử.

### `Dockerfile`

Dockerfile dùng môi trường Java 21 để chạy Gateway trong container. Nó sao chép JAR đã build sẵn vào container rồi chạy bằng `java -jar`.

Lưu ý: Dockerfile này **không build mã Java**. Trên máy mới, cần tạo JAR trước khi build image nếu thư mục `target` chưa có JAR.

### Maven Wrapper: `mvnw.cmd`, `mvnw` và `.mvn`

Maven Wrapper giúp chạy Maven mà không cần cài Maven toàn cục. Trên Windows dùng `mvnw.cmd`; trên macOS/Linux thường dùng `mvnw`. File cấu hình trong `.mvn/wrapper` xác định phiên bản Maven Wrapper cần tải/dùng.

### Kiểm thử

`ApiGatewayApplicationTests.java` có bài kiểm tra `contextLoads`, chủ yếu xác nhận Spring có thể khởi tạo application context. Bài kiểm tra này không xác nhận mọi route hoặc mọi backend đều hoạt động.

## 3. `AuthController` làm nhiệm vụ gì?

File: `auth-service/src/main/java/com/caffefood/auth/controller/AuthController.java`

Controller là lớp nhận request HTTP và trả response. `AuthController` định nghĩa tiền tố chung:

```text
/api/auth
```

Ba endpoint trong controller:

| Phương thức HTTP | URL đầy đủ | Nhiệm vụ |
|---|---|---|
| `GET` | `/api/auth/health` | Báo trạng thái của Auth Service |
| `POST` | `/api/auth/login` | Nhận thông tin và yêu cầu xử lý đăng nhập |
| `POST` | `/api/auth/logout` | Trả thông báo đăng xuất |

### `GET /api/auth/health`

Trả JSON đơn giản cho biết tên service và trạng thái `UP`. Đây là endpoint do ứng dụng định nghĩa; không phải cùng endpoint với `/actuator/health`.

### `POST /api/auth/login`

Request body là JSON có username và password. Ví dụ:

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json
```

```json
{
  "username": "admin",
  "password": "mật-khẩu-của-bạn"
}
```

Các phần trong hàm login:

- `@RequestBody`: Spring đọc JSON và chuyển thành đối tượng `LoginRequest`.
- `@Valid`: yêu cầu kiểm tra dữ liệu trước khi xử lý. Trong `LoginRequest`, username và password không được để trống.
- `authService.login(request)`: chuyển việc xử lý nghiệp vụ sang `AuthService`.
- `ResponseEntity.ok(...)`: trả kết quả với mã HTTP `200 OK` nếu xử lý thành công.

Trong `AuthService`, ứng dụng tìm người dùng, kiểm tra tài khoản có đang hoạt động không, so sánh mật khẩu với mật khẩu đã mã hóa BCrypt, rồi tạo JWT. Response chứa token, thời hạn token và thông tin người dùng.

Nếu username hoặc password không hợp lệ, hoặc tài khoản bị vô hiệu hóa, quá trình đăng nhập bị từ chối.

### `POST /api/auth/logout`

Endpoint hiện trả về thông báo “Đăng xuất thành công”. Theo cách triển khai hiện tại, JWT là stateless; endpoint này **không thu hồi token ở phía server**. Frontend chịu trách nhiệm xóa access token đang lưu. Vì vậy, thông báo thành công không đồng nghĩa token đã bị vô hiệu hóa trên backend.

## 4. Thứ tự xử lý một request đăng nhập

1. Frontend gửi `POST /api/auth/login` tới cổng 8080.
2. Gateway khớp đường dẫn `/api/auth/**`.
3. Gateway tìm `auth-service` qua Eureka và chuyển request tới service đó.
4. `AuthController` đọc, kiểm tra request rồi gọi `AuthService`.
5. `AuthService` xác thực tài khoản và tạo JWT nếu hợp lệ.
6. Kết quả đi ngược qua Gateway về frontend.

Để luồng này hoạt động, thông thường cần chạy MySQL, Eureka, Auth Service và API Gateway. Frontend là phía gửi request.

## 5. Thuật ngữ nhanh

- **API Gateway:** cổng chung để frontend gọi backend.
- **Route:** quy tắc chọn backend dựa trên URL.
- **Eureka:** danh bạ để các service đăng ký và tìm thấy nhau.
- **CORS:** danh sách website được trình duyệt cho phép gọi API.
- **JWT:** token chứng minh người dùng đã đăng nhập.
- **Controller:** nhận request HTTP và trả response.
- **Service:** nơi xử lý nghiệp vụ, chẳng hạn kiểm tra mật khẩu.
- **DTO:** đối tượng dùng để nhận hoặc trả dữ liệu qua API.

## 6. Ví dụ thật: tài khoản có sẵn rồi đăng nhập

### Trước hết: dự án hiện tạo tài khoản như thế nào?

Hiện tại dự án **chưa có chức năng đăng ký tài khoản mới với backend**. Trong `AuthController` chỉ có endpoint health, login và logout; không có endpoint đăng ký.

Khi khởi tạo database lần đầu, migration `V2__seed_initial_data.sql` thêm các tài khoản demo vào bảng `users`. Trang đăng nhập cũng điền sẵn `admin` và `password123` để minh họa.

Trang quản lý nhân sự hiện lấy dữ liệu từ `MOCK_USERS` và chỉ cập nhật trạng thái trong giao diện. Vì vậy, bấm “Thêm nhân sự” trên trang đó hiện **chưa tạo người dùng trong database**, và người dùng vừa thêm chưa thể đăng nhập bằng tài khoản đó.

### Đăng nhập bằng tài khoản demo diễn ra như sau

1. **Bạn mở trang `/login`.**  
   `LoginPage.tsx` hiển thị ô tên đăng nhập và mật khẩu. Trong bản demo, hai ô được điền sẵn `admin` và `password123`.

2. **Bạn bấm “Đăng nhập hệ thống”.**  
   Hàm `handleLogin` trong trang gọi `login(username, password)` từ `useAuthStore`.

3. **Frontend gửi thông tin qua API Gateway.**  
   `useAuthStore` gọi API `POST /auth/login`. API client có địa chỉ gốc `http://localhost:8080/api`, nên URL đầy đủ là:

   ```text
   http://localhost:8080/api/auth/login
   ```

   Nội dung gửi đi là:

   ```json
   {
     "username": "admin",
     "password": "password123"
   }
   ```

4. **Gateway chuyển request tới Auth Service.**  
   Gateway nhìn thấy đường dẫn `/api/auth/**`, tìm `auth-service` qua Eureka rồi chuyển request đến service đó.

5. **AuthController nhận request.**  
   `@RequestBody` biến JSON thành `LoginRequest`; `@Valid` kiểm tra username và password không bị bỏ trống. Sau đó controller gọi `AuthService`.

6. **AuthService kiểm tra tài khoản.**  
   Service tìm `admin` trong database, kiểm tra tài khoản đang hoạt động và so sánh mật khẩu nhập vào với mật khẩu BCrypt đã lưu. Database không lưu mật khẩu dạng chữ đọc được.

7. **Backend trả kết quả.**  
   Nếu hợp lệ, Auth Service tạo JWT và trả token cùng thông tin người dùng. Nếu không hợp lệ, frontend nhận lỗi và hiển thị thông báo đăng nhập thất bại.

8. **Frontend lưu trạng thái đăng nhập.**  
   `useAuthStore` lưu access token trong `localStorage` với tên `caffefood_token`, đồng thời lưu trạng thái người dùng. Sau đó trang hiển thị lời chào và chuyển người dùng tới khu vực phù hợp với vai trò.

9. **Các request sau mang theo token.**  
   API client tự đọc `caffefood_token` và thêm header:

   ```text
   Authorization: Bearer <token>
   ```

### Nếu muốn tạo tài khoản mới thật sự

Cần bổ sung chức năng tạo người dùng kết nối frontend với backend: endpoint tạo tài khoản, xử lý trong service, lưu người dùng vào database và mã hóa mật khẩu trước khi lưu. Trang quản lý nhân sự hiện tại chỉ là giao diện mẫu, chưa thực hiện các bước này.
