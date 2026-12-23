package com.caffefood.order.repository;

import com.caffefood.order.entity.DiningTable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DiningTableRepository extends JpaRepository<DiningTable, Long> {
    List<DiningTable> findByActiveTrueOrderByFloorAscTableNumberAsc();
    Optional<DiningTable> findByTableNumber(String tableNumber);
}
