package com.reusehub.order;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, UUID> {
  List<Order> findByBuyer_IdOrSeller_Id(Long buyerId, Long sellerId);
}
