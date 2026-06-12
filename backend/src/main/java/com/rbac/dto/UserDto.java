package com.rbac.dto;

import com.rbac.entity.User;
import java.time.LocalDateTime;

public class UserDto {
    private Long   id;
    private String name;
    private String email;
    private String status;
    private String roleName;
    private Long   roleId;
    private LocalDateTime createdAt;

    public UserDto() {}

    public UserDto(Long id, String name, String email, String status,
                   String roleName, Long roleId, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.status = status;
        this.roleName = roleName;
        this.roleId = roleId;
        this.createdAt = createdAt;
    }

    public static UserDto from(User u) {
        return new UserDto(
            u.getId(), u.getName(), u.getEmail(),
            u.getStatus().name(),
            u.getRole() != null ? u.getRole().getName() : null,
            u.getRole() != null ? u.getRole().getId()   : null,
            u.getCreatedAt()
        );
    }

    public Long getId()                        { return id; }
    public void setId(Long id)                 { this.id = id; }
    public String getName()                    { return name; }
    public void setName(String name)           { this.name = name; }
    public String getEmail()                   { return email; }
    public void setEmail(String email)         { this.email = email; }
    public String getStatus()                  { return status; }
    public void setStatus(String status)       { this.status = status; }
    public String getRoleName()                { return roleName; }
    public void setRoleName(String roleName)   { this.roleName = roleName; }
    public Long getRoleId()                    { return roleId; }
    public void setRoleId(Long roleId)         { this.roleId = roleId; }
    public LocalDateTime getCreatedAt()        { return createdAt; }
    public void setCreatedAt(LocalDateTime t)  { this.createdAt = t; }
}
