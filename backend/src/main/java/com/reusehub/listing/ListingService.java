package com.reusehub.listing;

import com.reusehub.auth.UserPrincipal;
import com.reusehub.common.ApiException;
import com.reusehub.listing.dto.ListingEventResponse;
import com.reusehub.listing.dto.ListingResponse;
import com.reusehub.user.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class ListingService {
  private final ListingRepository listingRepository;
  private final UserRepository userRepository;
  private final SimpMessagingTemplate messagingTemplate;

  public ListingService(
      ListingRepository listingRepository,
      UserRepository userRepository,
      SimpMessagingTemplate messagingTemplate
  ) {
    this.listingRepository = listingRepository;
    this.userRepository = userRepository;
    this.messagingTemplate = messagingTemplate;
  }

  public Listing create(UserPrincipal principal, Listing listing, List<String> imageUrls) {
    var user = userRepository.findById(principal.getUserId())
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

    listing.setUser(user);
    listing.clearImages();
    if (imageUrls != null) {
      imageUrls.forEach(listing::addImage);
    }

    Listing saved = listingRepository.save(listing);
    publishEvent(saved, "CREATED");
    return saved;
  }

  public Listing update(UserPrincipal principal, Long id, Listing updated, List<String> imageUrls) {
    Listing listing = getOwnedListing(principal, id);
    listing.setTitle(updated.getTitle());
    listing.setDescription(updated.getDescription());
    listing.setCategory(updated.getCategory());
    listing.setCondition(updated.getCondition());
    listing.setListingType(updated.getListingType());
    listing.setPrice(updated.getPrice());

    listing.clearImages();
    if (imageUrls != null) {
      imageUrls.forEach(listing::addImage);
    }

    Listing saved = listingRepository.save(listing);
    publishEvent(saved, "UPDATED");
    return saved;
  }

  public List<Listing> getForUser(UserPrincipal principal) {
    return listingRepository.findByUser_Id(principal.getUserId());
  }

  public Listing getById(Long id) {
    return listingRepository.findById(id)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found"));
  }

  public List<Listing> search(
      ListingCategory category,
      ItemCondition condition,
      ListingType type,
      BigDecimal minPrice,
      BigDecimal maxPrice,
      String keyword
  ) {
    Specification<Listing> spec = Specification.where(ListingSpecifications.isActive())
        .and(ListingSpecifications.hasCategory(category))
        .and(ListingSpecifications.hasCondition(condition))
        .and(ListingSpecifications.hasType(type))
        .and(ListingSpecifications.priceBetween(minPrice, maxPrice))
        .and(ListingSpecifications.keywordLike(keyword));

    return listingRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
  }

  public void delete(UserPrincipal principal, Long id) {
    Listing listing = getOwnedListing(principal, id);
    listingRepository.delete(listing);
    publishDelete(listing.getUser().getId(), listing.getId());
  }

  public Listing updateStatus(UserPrincipal principal, Long id, ListingStatus status) {
    Listing listing = getOwnedListing(principal, id);
    listing.setStatus(status);
    Listing saved = listingRepository.save(listing);
    publishEvent(saved, "UPDATED");
    return saved;
  }

  private Listing getOwnedListing(UserPrincipal principal, Long id) {
    Listing listing = getById(id);
    if (!listing.getUser().getId().equals(principal.getUserId())) {
      throw new ApiException(HttpStatus.FORBIDDEN, "Not listing owner");
    }
    return listing;
  }

  private void publishEvent(Listing listing, String action) {
    ListingEventResponse payload = new ListingEventResponse(
        action,
        listing.getId(),
        ListingResponse.from(listing)
    );
    messagingTemplate.convertAndSend(
        "/topic/listings/" + listing.getUser().getId(),
        payload
    );
  }

  private void publishDelete(Long userId, Long listingId) {
    ListingEventResponse payload = new ListingEventResponse(
        "DELETED",
        listingId,
        null
    );
    messagingTemplate.convertAndSend(
        "/topic/listings/" + userId,
        payload
    );
  }
}
