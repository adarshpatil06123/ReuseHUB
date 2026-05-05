package com.reusehub.order.dto;

import com.reusehub.listing.Listing;
import com.reusehub.order.Order;
import com.reusehub.order.OrderStatus;
import com.reusehub.order.OrderType;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record OrderResponse(
    UUID id,
    Long listingId,
    String listingTitle,
    String listingCategory,
    String listingImageUrl,
    OrderType type,
    OrderStatus status,
    BigDecimal offeredPrice,
    BigDecimal finalPrice,
    Long offeredListingId,
    String message,
    String role,
    String counterpartyName,
    Instant createdAt,
    Instant updatedAt
) {
  public static OrderResponse from(Order order, Long viewerId) {
    Listing listing = order.getListing();
    String listingImageUrl = listing.getImages().isEmpty()
        ? null
        : listing.getImages().get(0).getImageUrl();
    boolean isBuyer = order.getBuyer().getId().equals(viewerId);
    String role = isBuyer ? "BUYER" : "SELLER";
    String counterpartyName = isBuyer
        ? order.getSeller().getName()
        : order.getBuyer().getName();
    return new OrderResponse(
        order.getId(),
        listing.getId(),
        listing.getTitle(),
        listing.getCategory() != null ? listing.getCategory().name() : "",
        listingImageUrl,
        order.getType(),
        order.getStatus(),
        order.getOfferedPrice(),
        order.getFinalPrice(),
        order.getOfferedListingId(),
        order.getMessage(),
        role,
        counterpartyName,
        order.getCreatedAt(),
        order.getUpdatedAt()
    );
  }
}
