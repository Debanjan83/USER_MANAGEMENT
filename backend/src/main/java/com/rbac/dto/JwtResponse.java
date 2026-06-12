package com.rbac.dto;

import java.util.Set;

public class JwtResponse {
    private String      token;
    private String      type = "Bearer";
    private Long        id;
    private String      name;
    private String      email;
    private String      role;
    private Set<String> permissions;

    public JwtResponse() {}

    public JwtResponse(String token, Long id, String name, String email,
                       String role, Set<String> permissions) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.permissions = permissions;
    }

    public String getToken()                          { return token; }
    public void setToken(String token)                { this.token = token; }
    public String getType()                           { return type; }
    public void setType(String type)                  { this.type = type; }
    public Long getId()                               { return id; }
    public void setId(Long id)                        { this.id = id; }
    public String getName()                           { return name; }
    public void setName(String name)                  { this.name = name; }
    public String getEmail()                          { return email; }
    public void setEmail(String email)                { this.email = email; }
    public String getRole()                           { return role; }
    public void setRole(String role)                  { this.role = role; }
    public Set<String> getPermissions()               { return permissions; }
    public void setPermissions(Set<String> perms)     { this.permissions = perms; }

    // ── Builder ──────────────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String      token;
        private Long        id;
        private String      name;
        private String      email;
        private String      role;
        private Set<String> permissions;

        public Builder token(String token)            { this.token = token;             return this; }
        public Builder id(Long id)                    { this.id = id;                   return this; }
        public Builder name(String name)              { this.name = name;               return this; }
        public Builder email(String email)            { this.email = email;             return this; }
        public Builder role(String role)              { this.role = role;               return this; }
        public Builder permissions(Set<String> perms) { this.permissions = perms;      return this; }

        public JwtResponse build() {
            return new JwtResponse(token, id, name, email, role, permissions);
        }
    }
}
