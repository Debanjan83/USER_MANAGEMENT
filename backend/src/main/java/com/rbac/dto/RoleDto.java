package com.rbac.dto;

import com.rbac.entity.Role;
import java.util.Set;
import java.util.stream.Collectors;

public class RoleDto {
    private Long   id;
    private String name;
    private String description;
    private Set<PermissionDto> permissions;

    public RoleDto() {}

    public RoleDto(Long id, String name, String description, Set<PermissionDto> permissions) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.permissions = permissions;
    }

    public static RoleDto from(Role r) {
        Set<PermissionDto> perms = r.getPermissions().stream()
            .map(PermissionDto::from).collect(Collectors.toSet());
        return new RoleDto(r.getId(), r.getName(), r.getDescription(), perms);
    }

    public Long getId()                                    { return id; }
    public void setId(Long id)                             { this.id = id; }
    public String getName()                                { return name; }
    public void setName(String name)                       { this.name = name; }
    public String getDescription()                         { return description; }
    public void setDescription(String description)         { this.description = description; }
    public Set<PermissionDto> getPermissions()             { return permissions; }
    public void setPermissions(Set<PermissionDto> permissions) { this.permissions = permissions; }
}
