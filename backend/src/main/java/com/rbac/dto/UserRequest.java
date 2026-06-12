package com.rbac.dto;

public class UserRequest {
    private String name;
    private String email;
    private String password;
    private String status;
    private Long   roleId;

    public UserRequest() {}

    public String getName()                  { return name; }
    public void setName(String name)         { this.name = name; }
    public String getEmail()                 { return email; }
    public void setEmail(String email)       { this.email = email; }
    public String getPassword()              { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getStatus()                { return status; }
    public void setStatus(String status)     { this.status = status; }
    public Long getRoleId()                  { return roleId; }
    public void setRoleId(Long roleId)       { this.roleId = roleId; }
}
