package com.rbac.dto;

import com.rbac.entity.Task;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskDto {
    private Long          id;
    private String        title;
    private String        description;
    private Long          assignedToId;
    private String        assignedToName;
    private Long          assignedById;
    private String        assignedByName;
    private String        status;
    private String        priority;
    private LocalDate     dueDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public TaskDto() {}

    public static TaskDto from(Task t) {
        TaskDto d = new TaskDto();
        d.id             = t.getId();
        d.title          = t.getTitle();
        d.description    = t.getDescription();
        d.assignedToId   = t.getAssignedTo()   != null ? t.getAssignedTo().getId()   : null;
        d.assignedToName = t.getAssignedTo()   != null ? t.getAssignedTo().getName() : null;
        d.assignedById   = t.getAssignedBy().getId();
        d.assignedByName = t.getAssignedBy().getName();
        d.status         = t.getStatus().name();
        d.priority       = t.getPriority().name();
        d.dueDate        = t.getDueDate();
        d.createdAt      = t.getCreatedAt();
        d.updatedAt      = t.getUpdatedAt();
        return d;
    }

    public Long getId()                { return id; }
    public String getTitle()           { return title; }
    public String getDescription()     { return description; }
    public Long getAssignedToId()      { return assignedToId; }
    public String getAssignedToName()  { return assignedToName; }
    public Long getAssignedById()      { return assignedById; }
    public String getAssignedByName()  { return assignedByName; }
    public String getStatus()          { return status; }
    public String getPriority()        { return priority; }
    public LocalDate getDueDate()      { return dueDate; }
    public LocalDateTime getCreatedAt(){ return createdAt; }
    public LocalDateTime getUpdatedAt(){ return updatedAt; }
}
