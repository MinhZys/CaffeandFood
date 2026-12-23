package com.caffefood.order.repository;

import com.caffefood.order.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderCode(String orderCode);
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByStatusInOrderByCreatedAtDesc(Collection<String> statuses);
    List<Order> findByStatusInOrderByCreatedAtAsc(Collection<String> statuses);
    List<Order> findByCreatedByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findByTableIdAndStatusInOrderByCreatedAtDesc(Long tableId, Collection<String> statuses);
    boolean existsByTableIdAndStatusIn(Long tableId, Collection<String> statuses);
}
