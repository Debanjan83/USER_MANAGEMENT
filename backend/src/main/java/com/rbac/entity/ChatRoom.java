package com.rbac.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "chat_rooms")
public class ChatRoom {

    public enum Type { DIRECT, GROUP }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Type type = Type.GROUP;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "chat_room_members",
        joinColumns        = @JoinColumn(name = "room_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id"))
    private Set<User> members = new HashSet<>();

    @CreationTimestamp @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public ChatRoom() {}

    public Long getId()                    { return id; }
    public void setId(Long id)             { this.id = id; }
    public String getName()                { return name; }
    public void setName(String name)       { this.name = name; }
    public Type getType()                  { return type; }
    public void setType(Type type)         { this.type = type; }
    public User getCreatedBy()             { return createdBy; }
    public void setCreatedBy(User u)       { this.createdBy = u; }
    public Set<User> getMembers()          { return members; }
    public void setMembers(Set<User> m)    { this.members = m; }
    public LocalDateTime getCreatedAt()    { return createdAt; }
}
