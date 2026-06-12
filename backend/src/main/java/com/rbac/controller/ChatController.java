package com.rbac.controller;

import com.rbac.dto.*;
import com.rbac.service.ChatService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatService            chatService;
    private final SimpMessagingTemplate  messagingTemplate;

    public ChatController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService       = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    // ── REST endpoints ────────────────────────────────────────
    @GetMapping("/rooms")
    @PreAuthorize("hasAuthority('chat:access')")
    public ResponseEntity<List<ChatRoomDto>> myRooms(Authentication auth) {
        return ResponseEntity.ok(chatService.getRoomsForUser(auth.getName()));
    }

    @PostMapping("/rooms")
    @PreAuthorize("hasAuthority('chat:access')")
    public ResponseEntity<ChatRoomDto> createRoom(@RequestBody CreateRoomRequest req,
                                                   Authentication auth) {
        return ResponseEntity.ok(chatService.createRoom(req, auth.getName()));
    }

    @GetMapping("/rooms/{roomId}")
    @PreAuthorize("hasAuthority('chat:access')")
    public ResponseEntity<ChatRoomDto> getRoom(@PathVariable Long roomId) {
        return ResponseEntity.ok(chatService.getRoom(roomId));
    }

    @GetMapping("/rooms/{roomId}/messages")
    @PreAuthorize("hasAuthority('chat:access')")
    public ResponseEntity<Page<MessageDto>> getMessages(
            @PathVariable Long roomId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(chatService.getMessages(roomId, page, size));
    }

    @PostMapping("/rooms/{roomId}/members/{userId}")
    @PreAuthorize("hasAuthority('chat:access')")
    public ResponseEntity<Void> addMember(@PathVariable Long roomId, @PathVariable Long userId) {
        chatService.addMember(roomId, userId);
        return ResponseEntity.ok().build();
    }

    // ── WebSocket endpoint ────────────────────────────────────
    // Client sends to: /app/chat/{roomId}
    // Server broadcasts to: /topic/room/{roomId}
    @MessageMapping("/chat/{roomId}")
    public void handleMessage(@DestinationVariable Long roomId,
                              @Payload SendMessageRequest req,
                              Principal principal) {
        MessageDto saved = chatService.saveMessage(roomId, principal.getName(), req.getContent());
        messagingTemplate.convertAndSend("/topic/room/" + roomId, saved);
    }
}
