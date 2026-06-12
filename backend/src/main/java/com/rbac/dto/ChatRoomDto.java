package com.rbac.dto;

import com.rbac.entity.ChatRoom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class ChatRoomDto {
    private Long   id;
    private String name;
    private String type;
    private Long   createdById;
    private String createdByName;
    private List<MemberInfo> members;
    private LocalDateTime createdAt;

    public static class MemberInfo {
        public Long   id;
        public String name;
        public String email;
        public MemberInfo(Long id, String name, String email) {
            this.id = id; this.name = name; this.email = email;
        }
    }

    public ChatRoomDto() {}

    public static ChatRoomDto from(ChatRoom r) {
        ChatRoomDto d = new ChatRoomDto();
        d.id            = r.getId();
        d.name          = r.getName();
        d.type          = r.getType().name();
        d.createdById   = r.getCreatedBy().getId();
        d.createdByName = r.getCreatedBy().getName();
        d.createdAt     = r.getCreatedAt();
        d.members       = r.getMembers().stream()
            .map(u -> new MemberInfo(u.getId(), u.getName(), u.getEmail()))
            .collect(Collectors.toList());
        return d;
    }

    public Long getId()                      { return id; }
    public String getName()                  { return name; }
    public String getType()                  { return type; }
    public Long getCreatedById()             { return createdById; }
    public String getCreatedByName()         { return createdByName; }
    public List<MemberInfo> getMembers()     { return members; }
    public LocalDateTime getCreatedAt()      { return createdAt; }
}
