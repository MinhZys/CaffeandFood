#!/bin/bash
echo "============================================"
echo "  Caffe&Food - Development Environment"
echo "============================================"
echo

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Check if .env file exists
if [ ! -f "$PROJECT_DIR/.env" ]; then
    echo "[ERROR] .env file not found!"
    echo "Please copy .env.example to .env and configure it."
    echo "  cp .env.example .env"
    exit 1
fi

echo "Starting MySQL with Docker Compose..."
docker compose -f "$PROJECT_DIR/docker-compose.yml" up -d mysql

echo "Waiting for MySQL to be ready..."
sleep 15

echo
echo "MySQL is starting. You can now start individual services:"
echo
echo "  Service Discovery:  cd service-discovery && ./mvnw spring-boot:run"
echo "  API Gateway:        cd api-gateway && ./mvnw spring-boot:run"
echo "  Auth Service:       cd auth-service && ./mvnw spring-boot:run"
echo "  Menu Service:       cd menu-service && ./mvnw spring-boot:run"
echo "  Order Service:      cd order-service && ./mvnw spring-boot:run"
echo "  Payment Service:    cd payment-service && ./mvnw spring-boot:run"
echo "  Inventory Service:  cd inventory-service && ./mvnw spring-boot:run"
echo "  Report Service:     cd report-service && ./mvnw spring-boot:run"
echo "  Frontend:           cd frontend && npm run dev"
echo
