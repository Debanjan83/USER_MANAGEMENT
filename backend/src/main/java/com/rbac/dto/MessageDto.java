package com.rbac.dto;

import com.rbac.entity.Message;
import java.time.LocalDateTime;

public class MessageDto {
    private Long          id;
    private Long          roomId;
    private Long          senderId;
    private String        senderName;
    private String        content;
    private LocalDateTime sentAt;

    public MessageDto() {}

    public static MessageDto from(Message m) {
        MessageDto d = new MessageDto();
        d.id         = m.getId();
        d.roomId     = m.getRoom().getId();
        d.senderId   = m.getSender().getId();
        d.senderName = m.getSender().getName();
        d.content    = m.getContent();
        d.sentAt     = m.getSentAt();
        return d;
    }

    public Long getId()                   { return id; }
    public void setId(Long id)            { this.id = id; }
    public Long getRoomId()               { return roomId; }
    public void setRoomId(Long roomId)    { this.roomId = roomId; }
    public Long getSenderId()             { return senderId; }
    public void setSenderId(Long id)      { this.senderId = id; }
    public String getSenderName()         { return senderName; }
    public void setSenderName(String n)   { this.senderName = n; }
    public String getContent()            { return content; }
    public void setContent(String c)      { this.content = c; }
    public LocalDateTime getSentAt()      { return sentAt; }
    public void setSentAt(LocalDateTime t){ this.sentAt = t; }
}
