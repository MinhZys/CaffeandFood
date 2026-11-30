# Caffe&Food — System Architecture

## Overview

Caffe&Food is a café and food management system built with a microservices architecture.

## Architecture Diagram

```
┌─────────────┐     ┌──────────────┐     ┌───────────────────┐
│   Frontend   │────▶│  API Gateway  │────▶│ Service Discovery │
│  (React/TS)  │     │  (Port 8080)  │     │   (Eureka 8761)   │
└─────────────┘     └──────┬───────┘     └───────────────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
    ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼──────┐
    │   Auth     │   │   Menu    │   │   Order    │
    │  (8081)    │   │  (8082)   │   │  (8083)    │
    └───────────┘   └───────────┘   └────────────┘
          │                │                │
    ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼──────┐
    │  Payment   │   │ Inventory │   │   Report   │
    │  (8084)    │   │  (8085)   │   │  (8086)    │
    └───────────┘   └───────────┘   └────────────┘
          │                │                │
          └────────────────┼────────────────┘
                           │
                    ┌──────▼──────┐
                    │   MySQL 8   │
                    │  (Port 3306) │
                    └─────────────┘
```

## Services

| Service | Port | Database | Description |
|---------|------|----------|-------------|
| Frontend | 5173 | — | React + TypeScript SPA |
| API Gateway | 8080 | — | Request routing, CORS, auth filter |
| Service Discovery | 8761 | — | Eureka Server |
| Auth Service | 8081 | caffefood_auth | Authentication, authorization, JWT |
| Menu Service | 8082 | caffefood_menu | Categories, menu items, pricing |
| Order Service | 8083 | caffefood_order | Tables, QR codes, orders |
| Payment Service | 8084 | caffefood_payment | Invoices, payments, transactions |
| Inventory Service | 8085 | caffefood_inventory | Ingredients, stock management |
| Report Service | 8086 | caffefood_report | Revenue reports, analytics |

## Technology Stack

- **Frontend**: React, TypeScript, Vite, React Router, Axios, TanStack Query
- **Backend**: Java 21, Spring Boot 3.4.1, Spring Cloud 2024.0.0
- **Database**: MySQL 8.0 (separate schema per service)
- **Infrastructure**: Docker, Docker Compose
- **API Gateway**: Spring Cloud Gateway
- **Service Discovery**: Netflix Eureka
- **Database Migrations**: Flyway
- **Authentication**: JWT (JSON Web Tokens)

## Design Principles

1. **Database per service**: Each microservice owns its data
2. **No cross-database foreign keys**: Services communicate via REST APIs
3. **Server-side validation**: Never trust client-sent totals or prices
4. **Idempotent operations**: Protect against duplicate processing
5. **BigDecimal for money**: No floating-point currency calculations
6. **Flyway migrations**: Version-controlled database schema
