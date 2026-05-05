package com.reusehub.chat;

import com.reusehub.chat.dto.ChatMessageDto;
import com.reusehub.chat.dto.ChatThreadSummaryResponse;
import com.reusehub.common.ApiException;
import com.reusehub.listing.ListingRepository;
import com.reusehub.user.UserRepository;
import jakarta.transaction.Transactional;
import java.time.Instant;
import java.util.List;
import java.util.Comparator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class ChatService {
  private final ChatThreadRepository chatThreadRepository;
  private final ChatMessageRepository chatMessageRepository;
  private final ListingRepository listingRepository;
  private final UserRepository userRepository;

  public ChatService(
      ChatThreadRepository chatThreadRepository,
      ChatMessageRepository chatMessageRepository,
      ListingRepository listingRepository,
      UserRepository userRepository
  ) {
    this.chatThreadRepository = chatThreadRepository;
    this.chatMessageRepository = chatMessageRepository;
    this.listingRepository = listingRepository;
    this.userRepository = userRepository;
  }

  @Transactional
  public ChatThread getOrCreateThread(Long listingId, Long userId, Long otherUserId) {
    if (!listingRepository.existsById(listingId)) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Listing not found");
    }

    long low = Math.min(userId, otherUserId);
    long high = Math.max(userId, otherUserId);
    String threadKey = listingId + "-" + low + "-" + high;

    return chatThreadRepository.findByThreadKey(threadKey)
        .orElseGet(() -> {
          ChatThread thread = new ChatThread();
          thread.setListingId(listingId);
          thread.setParticipantLowId(low);
          thread.setParticipantHighId(high);
          thread.setThreadKey(threadKey);
          return chatThreadRepository.save(thread);
        });
  }

  public List<ChatMessageDto> getMessages(ChatThread thread) {
    return chatMessageRepository.findByThreadOrderByCreatedAtAsc(thread)
        .stream()
        .map(this::toDto)
        .toList();
  }

  @Transactional
  public ChatMessageDto saveMessage(ChatThread thread, Long senderId, String content) {
    ChatMessage message = new ChatMessage();
    message.setThread(thread);
    message.setSenderId(senderId);
    message.setContent(content);
    ChatMessage saved = chatMessageRepository.save(message);
    thread.setUpdatedAt(Instant.now());
    chatThreadRepository.save(thread);
    return toDto(saved);
  }

  public List<ChatThreadSummaryResponse> getThreadSummaries(Long userId) {
    return chatThreadRepository.findByParticipantLowIdOrParticipantHighId(userId, userId)
        .stream()
        .map(thread -> {
          Long otherUserId = thread.getParticipantLowId().equals(userId)
              ? thread.getParticipantHighId()
              : thread.getParticipantLowId();
          var otherUser = userRepository.findById(otherUserId).orElse(null);
          var lastMessage = chatMessageRepository.findTopByThreadOrderByCreatedAtDesc(thread)
              .orElse(null);
          Instant lastAt = lastMessage != null ? lastMessage.getCreatedAt() : thread.getUpdatedAt();
          return new ChatThreadSummaryResponse(
              thread.getThreadKey(),
              thread.getListingId(),
              otherUserId,
              otherUser != null ? otherUser.getName() : "Unknown",
              otherUser != null ? otherUser.getProfileImageUrl() : null,
              lastMessage != null ? lastMessage.getContent() : "No messages yet",
              lastAt
          );
        })
        .sorted(Comparator.comparing(ChatThreadSummaryResponse::lastMessageAt,
            Comparator.nullsLast(Comparator.naturalOrder())).reversed())
        .toList();
  }

  private ChatMessageDto toDto(ChatMessage message) {
    return new ChatMessageDto(
        message.getId(),
        message.getThread().getThreadKey(),
        message.getSenderId(),
        message.getContent(),
        message.getCreatedAt()
    );
  }
}
