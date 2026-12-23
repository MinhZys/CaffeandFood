package com.caffefood.order.repository;

import com.caffefood.order.entity.TableQrToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TableQrTokenRepository extends JpaRepository<TableQrToken, Long> {
    Optional<TableQrToken> findByQrTokenAndIsActiveTrue(String qrToken);
    Optional<TableQrToken> findByQrToken(String qrToken);
    Optional<TableQrToken> findFirstByTableIdAndIsActiveTrue(Long tableId);
    List<TableQrToken> findByTableIdAndIsActiveTrue(Long tableId);
}
