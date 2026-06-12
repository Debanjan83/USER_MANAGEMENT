package com.rbac.dto;

import java.util.List;

public class CreateRoomRequest {
    private String     name;
    private String     type;   // GROUP or DIRECT
    private List<Long> memberIds;

    public CreateRoomRequest() {}
    public String getName()                  { return name; }
    public void setName(String name)         { this.name = name; }
    public String getType()                  { return type; }
    public void setType(String type)         { this.type = type; }
    public List<Long> getMemberIds()         { return memberIds; }
    public void setMemberIds(List<Long> ids) { this.memberIds = ids; }
}
