package com.reusehub.chat;

import com.reusehub.auth.UserPrincipal;
import com.reusehub.chat.dto.ChatThreadSummaryResponse;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/chats")
public class ChatRestController {
  private final ChatService chatService;

  public ChatRestController(ChatService chatService) {
    this.chatService = chatService;
  }

  @GetMapping
  public List<ChatThreadSummaryResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
    return chatService.getThreadSummaries(principal.getUserId());
  }
}
