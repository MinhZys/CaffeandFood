package com.caffefood.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("auth-service", r -> r
                        .path("/api/auth/**")
                        .uri("lb://auth-service"))
                .route("menu-service", r -> r
                        .path("/api/menu/**", "/api/categories/**")
                        .uri("lb://menu-service"))
                .route("order-service", r -> r
                        .path("/api/orders/**", "/api/tables/**")
                        .uri("lb://order-service"))
                .route("payment-service", r -> r
                        .path("/api/payments/**", "/api/invoices/**")
                        .uri("lb://payment-service"))
                .route("inventory-service", r -> r
                        .path("/api/inventory/**", "/api/ingredients/**")
                        .uri("lb://inventory-service"))
                .route("report-service", r -> r
                        .path("/api/reports/**")
                        .uri("lb://report-service"))
                .build();
    }
}
