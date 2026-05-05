package com.reusehub.order;

import com.reusehub.common.ApiException;
import com.reusehub.listing.Listing;
import com.reusehub.listing.ListingRepository;
import com.reusehub.order.dto.OrderCreateRequest;
import com.reusehub.order.dto.OrderEventResponse;
import com.reusehub.order.dto.OrderResponse;
import com.reusehub.order.dto.OrderStatusUpdateRequest;
import com.reusehub.user.UserRepository;
import jakarta.transaction.Transactional;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class OrderService {
  private final OrderRepository orderRepository;
  private final ListingRepository listingRepository;
  private final UserRepository userRepository;
  private final SimpMessagingTemplate messagingTemplate;

  public OrderService(
      OrderRepository orderRepository,
      ListingRepository listingRepository,
      UserRepository userRepository,
      SimpMessagingTemplate messagingTemplate
  ) {
    this.orderRepository = orderRepository;
    this.listingRepository = listingRepository;
    this.userRepository = userRepository;
    this.messagingTemplate = messagingTemplate;
  }

  public List<OrderResponse> listForUser(Long userId) {
    return orderRepository.findByBuyer_IdOrSeller_Id(userId, userId)
        .stream()
        .map(order -> OrderResponse.from(order, userId))
        .toList();
  }

  @Transactional
  public OrderResponse create(Long userId, OrderCreateRequest request) {
    Listing listing = listingRepository.findById(request.listingId())
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found"));

    var buyer = userRepository.findById(userId)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

    var seller = listing.getUser();

    Order order = new Order();
    order.setListing(listing);
    order.setBuyer(buyer);
    order.setSeller(seller);
    order.setType(request.type());
    order.setOfferedPrice(request.offeredPrice());
    order.setFinalPrice(request.finalPrice());
    order.setOfferedListingId(request.offeredListingId());
    order.setMessage(request.message());
    order.setExpiresAt(request.expiresAt());

    Order saved = orderRepository.save(order);
    OrderResponse response = OrderResponse.from(saved, userId);
    publishEvent(saved, "CREATED");
    return response;
  }

  @Transactional
  public OrderResponse updateStatus(Long userId, UUID orderId, OrderStatusUpdateRequest request) {
    Order order = orderRepository.findById(orderId)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

    if (!order.getBuyer().getId().equals(userId) && !order.getSeller().getId().equals(userId)) {
      throw new ApiException(HttpStatus.FORBIDDEN, "Not allowed");
    }

    order.setStatus(request.status());
    if (request.finalPrice() != null) {
      order.setFinalPrice(request.finalPrice());
    }
    if (request.completedAt() != null) {
      order.setCompletedAt(request.completedAt());
    }

    Order saved = orderRepository.save(order);
    publishEvent(saved, "UPDATED");
    return OrderResponse.from(saved, userId);
  }

  private void publishEvent(Order order, String action) {
    OrderEventResponse buyerEvent = new OrderEventResponse(
        action,
        OrderResponse.from(order, order.getBuyer().getId())
    );
    OrderEventResponse sellerEvent = new OrderEventResponse(
        action,
        OrderResponse.from(order, order.getSeller().getId())
    );
    messagingTemplate.convertAndSend(
        "/topic/orders/" + order.getBuyer().getId(),
        buyerEvent
    );
    messagingTemplate.convertAndSend(
        "/topic/orders/" + order.getSeller().getId(),
        sellerEvent
    );
  }
}
