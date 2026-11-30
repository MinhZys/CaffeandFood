# ☕ Caffe&Food

A comprehensive café and food management system built with a microservices architecture. Manage menus, take orders via QR codes, process payments, track inventory, and generate business reports — all from a modern web interface.

## Prerequisites

- **Java 21** (JDK) — each service includes Maven Wrapper, no global Maven install needed
- **Node.js 18+** and **npm** — for the React frontend
- **Docker** and **Docker Compose** — for MySQL and containerized deployment

## Quick Start

### 1. Clone and configure

```bash
git clone <repository-url>
cd CaffeAndFood
cp .env.example .env
# Edit .env and set secure passwords and JWT secret
```

### 2. Start MySQL

```bash
# Windows
scripts\start-dev.cmd

# Linux / macOS
chmod +x scripts/start-dev.sh
./scripts/start-dev.sh
```

### 3. Start services (in separate terminals)

Start services in this order:

```bash
# 1. Service Discovery (must start first)
cd service-discovery
./mvnw spring-boot:run      # Linux/macOS
mvnw spring-boot:run         # Windows

# 2. API Gateway
cd api-gateway
./mvnw spring-boot:run

# 3. Backend services (can start in any order)
cd auth-service && ./mvnw spring-boot:run
cd menu-service && ./mvnw spring-boot:run
cd order-service && ./mvnw spring-boot:run
cd payment-service && ./mvnw spring-boot:run
cd inventory-service && ./mvnw spring-boot:run
cd report-service && ./mvnw spring-boot:run

# 4. Frontend
cd frontend
npm install
npm run dev
```

### 4. Full Docker deployment

```bash
docker compose up --build
```

## Project Structure

```
CaffeAndFood/
├── api-gateway/              # Spring Cloud Gateway (port 8080)
├── service-discovery/        # Eureka Server (port 8761)
├── auth-service/             # Authentication & JWT (port 8081)
├── menu-service/             # Menu & categories (port 8082)
├── order-service/            # Orders & tables (port 8083)
├── payment-service/          # Payments & invoices (port 8084)
├── inventory-service/        # Inventory & stock (port 8085)
├── report-service/           # Reports & analytics (port 8086)
├── frontend/                 # React + TypeScript SPA (port 5173)
├── infrastructure/
│   └── mysql/init/           # Database initialization scripts
├── scripts/                  # Development helper scripts
├── docs/                     # Architecture documentation
├── docker-compose.yml        # Full-stack container orchestration
├── .env.example              # Environment variable template
└── .gitignore
```

## Port Assignments

| Service            | Port |
|--------------------|------|
| Frontend           | 5173 |
| API Gateway        | 8080 |
| Service Discovery  | 8761 |
| Auth Service       | 8081 |
| Menu Service       | 8082 |
| Order Service      | 8083 |
| Payment Service    | 8084 |
| Inventory Service  | 8085 |
| Report Service     | 8086 |
| MySQL              | 3306 |

## Technology Stack

| Layer          | Technology                                      |
|----------------|------------------------------------------------|
| Frontend       | React, TypeScript, Vite, React Router, Axios   |
| Backend        | Java 21, Spring Boot 3.4.1, Spring Cloud 2024.0.0 |
| Database       | MySQL 8.0 (Unified schema: `caffe_food_db`, 35 domain tables) |
| API Gateway    | Spring Cloud Gateway                           |
| Discovery      | Netflix Eureka                                  |
| Migrations     | Flyway (Central owner: `auth-service`)         |
| Auth           | JWT (JSON Web Tokens)                           |
| Containers     | Docker, Docker Compose                          |

## Database Architecture

The system uses a single unified MySQL 8.0 database named `caffe_food_db` shared across all backend services:

- **Schema Name**: `caffe_food_db`
- **Default Port**: `3306`
- **Character Set / Collation**: `utf8mb4` / `utf8mb4_unicode_ci` (Storage Engine: `InnoDB`)
- **Number of Domain Tables**: 35 tables across all functional domains:
  - *Authentication*: `users`, `roles`, `user_roles`, `refresh_tokens`
  - *Catalog & Menu*: `categories`, `products`, `product_images`, `product_option_groups`, `product_option_values`
  - *Tables & QR*: `dining_tables`, `table_qr_tokens`
  - *Orders*: `orders`, `order_items`, `order_item_options`, `order_status_history`, `order_item_status_history`
  - *Invoicing & Payments*: `invoices`, `invoice_items`, `payments`, `payment_status_history`, `refunds`
  - *Inventory & Stock*: `units_of_measure`, `ingredients`, `warehouses`, `inventory_balances`, `inventory_movements`
  - *Recipes & Procurement*: `recipes`, `recipe_items`, `suppliers`, `purchase_receipts`, `purchase_receipt_items`
  - *Promotions & Audit*: `promotions`, `promotion_usages`, `daily_sales_summaries`, `audit_logs`
- **Flyway Migration Owner**: `auth-service` acts as the single migration owner executing `V1__init_caffe_food_schema.sql` and `V2__seed_initial_data.sql`. All other services have Flyway disabled (`flyway.enabled: false`) and Hibernate configured to `ddl-auto: validate` to prevent migration conflicts.
- **Environment Variables**:
  - `DB_HOST`: Hostname (`127.0.0.1` / `localhost` locally, `mysql` in Docker network)
  - `DB_PORT`: `3306`
  - `DB_NAME`: `caffe_food_db`
  - `DB_USERNAME`: Database username (default `caffefood_user`)
  - `DB_PASSWORD`: Database user password

## Development Commands

```bash
# Start only MySQL
docker compose up -d mysql

# Start everything in Docker
docker compose up --build

# Stop all containers
docker compose down

# Stop and remove data volumes
docker compose down -v

# View logs for a specific service
docker compose logs -f <service-name>

# Rebuild a single service
docker compose up --build <service-name>
```

## Useful URLs

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend application |
| http://localhost:8080 | API Gateway |
| http://localhost:8761 | Eureka Dashboard |
| http://localhost:8080/actuator/health | Gateway health check |

## Project Status

> **Note**: This project is scaffolded with full project structure, configuration, Dockerfiles, database migrations, and build files. Service business logic, API endpoints, and frontend components are under active development.

## License

This project is proprietary software. All rights reserved.
