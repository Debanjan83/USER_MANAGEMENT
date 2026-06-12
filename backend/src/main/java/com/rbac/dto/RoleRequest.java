package com.rbac.dto;

import java.util.List;

public class RoleRequest {
    private String     name;
    private String     description;
    private List<Long> permissionIds;

    public RoleRequest() {}

    public String getName()                          { return name; }
    public void setName(String name)                 { this.name = name; }
    public String getDescription()                   { return description; }
    public void setDescription(String description)   { this.description = description; }
    public List<Long> getPermissionIds()             { return permissionIds; }
    public void setPermissionIds(List<Long> ids)     { this.permissionIds = ids; }
}
