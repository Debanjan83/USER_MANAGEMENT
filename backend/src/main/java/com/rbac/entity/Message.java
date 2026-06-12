package com.rbac.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
public class Message {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private ChatRoom room;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @CreationTimestamp @Column(name = "sent_at", updatable = false)
    private LocalDateTime sentAt;

    public Message() {}

    public Long getId()                     { return id; }
    public void setId(Long id)              { this.id = id; }
    public ChatRoom getRoom()               { return room; }
    public void setRoom(ChatRoom room)      { this.room = room; }
    public User getSender()                 { return sender; }
    public void setSender(User sender)      { this.sender = sender; }
    public String getContent()              { return content; }
    public void setContent(String content)  { this.content = content; }
    public LocalDateTime getSentAt()        { return sentAt; }
}
