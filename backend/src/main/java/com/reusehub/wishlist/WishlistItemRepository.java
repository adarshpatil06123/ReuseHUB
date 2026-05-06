package com.reusehub.wishlist;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
  List<WishlistItem> findByUser_IdOrderByCreatedAtDesc(Long userId);
  Optional<WishlistItem> findByUser_IdAndListing_Id(Long userId, Long listingId);
  boolean existsByUser_IdAndListing_Id(Long userId, Long listingId);
  void deleteByUser_IdAndListing_Id(Long userId, Long listingId);
  @Modifying
  @Transactional
  void deleteByUser_Id(Long userId);
}
