package com.rbac.service;

import com.rbac.dto.ChatRoomDto;
import com.rbac.dto.CreateRoomRequest;
import com.rbac.dto.MessageDto;
import com.rbac.entity.ChatRoom;
import com.rbac.entity.Message;
import com.rbac.entity.User;
import com.rbac.exception.ResourceNotFoundException;
import com.rbac.repository.ChatRoomRepository;
import com.rbac.repository.MessageRepository;
import com.rbac.repository.UserRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final ChatRoomRepository roomRepo;
    private final MessageRepository  messageRepo;
    private final UserRepository     userRepo;

    public ChatService(ChatRoomRepository roomRepo, MessageRepository messageRepo,
                       UserRepository userRepo) {
        this.roomRepo    = roomRepo;
        this.messageRepo = messageRepo;
        this.userRepo    = userRepo;
    }

    public List<ChatRoomDto> getRoomsForUser(String email) {
        User user = userRepo.findByEmail(email).orElseThrow();
        return roomRepo.findRoomsForUser(user.getId())
            .stream().map(ChatRoomDto::from).collect(Collectors.toList());
    }

    @Transactional
    public ChatRoomDto createRoom(CreateRoomRequest req, String creatorEmail) {
        User creator = userRepo.findByEmail(creatorEmail).orElseThrow();

        ChatRoom room = new ChatRoom();
        room.setName(req.getName());
        room.setType(req.getType() != null
            ? ChatRoom.Type.valueOf(req.getType()) : ChatRoom.Type.GROUP);
        room.setCreatedBy(creator);

        Set<User> members = new HashSet<>();
        members.add(creator);
        if (req.getMemberIds() != null) {
            members.addAll(userRepo.findAllById(req.getMemberIds()));
        }
        room.setMembers(members);
        return ChatRoomDto.from(roomRepo.save(room));
    }

    @Transactional
    public void addMember(Long roomId, Long userId) {
        ChatRoom room = roomRepo.findById(roomId)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + roomId));
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        room.getMembers().add(user);
        roomRepo.save(room);
    }

    public Page<MessageDto> getMessages(Long roomId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return messageRepo.findByRoomIdOrderBySentAtAsc(roomId, pageable)
            .map(MessageDto::from);
    }

    // Called by both REST and WebSocket
    @Transactional
    public MessageDto saveMessage(Long roomId, String senderEmail, String content) {
        ChatRoom room = roomRepo.findById(roomId)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + roomId));
        User sender = userRepo.findByEmail(senderEmail).orElseThrow();

        Message msg = new Message();
        msg.setRoom(room);
        msg.setSender(sender);
        msg.setContent(content);
        return MessageDto.from(messageRepo.save(msg));
    }

    public ChatRoomDto getRoom(Long roomId) {
        return ChatRoomDto.from(roomRepo.findById(roomId)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found: " + roomId)));
    }
}
