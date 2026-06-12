package com.rbac.dto;

import java.time.LocalDate;

public class TaskRequest {
    private String    title;
    private String    description;
    private Long      assignedToId;
    private String    status;
    private String    priority;
    private LocalDate dueDate;

    public TaskRequest() {}
    public String getTitle()                  { return title; }
    public void setTitle(String title)        { this.title = title; }
    public String getDescription()            { return description; }
    public void setDescription(String d)      { this.description = d; }
    public Long getAssignedToId()             { return assignedToId; }
    public void setAssignedToId(Long id)      { this.assignedToId = id; }
    public String getStatus()                 { return status; }
    public void setStatus(String status)      { this.status = status; }
    public String getPriority()               { return priority; }
    public void setPriority(String priority)  { this.priority = priority; }
    public LocalDate getDueDate()             { return dueDate; }
    public void setDueDate(LocalDate d)       { this.dueDate = d; }
}
