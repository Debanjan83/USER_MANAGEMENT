package com.rbac.dto;

import com.rbac.entity.Attendance;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class AttendanceDto {
    private Long          id;
    private Long          userId;
    private String        userName;
    private LocalDate     workDate;
    private LocalDateTime clockIn;
    private LocalDateTime clockOut;
    private Integer       durationMinutes;
    private String        notes;
    private boolean       clockedOut;

    public AttendanceDto() {}

    public static AttendanceDto from(Attendance a) {
        AttendanceDto d = new AttendanceDto();
        d.id              = a.getId();
        d.userId          = a.getUser().getId();
        d.userName        = a.getUser().getName();
        d.workDate        = a.getWorkDate();
        d.clockIn         = a.getClockIn();
        d.clockOut        = a.getClockOut();
        d.durationMinutes = a.getDurationMinutes();
        d.notes           = a.getNotes();
        d.clockedOut      = a.getClockOut() != null;
        return d;
    }

    public Long getId()                          { return id; }
    public Long getUserId()                      { return userId; }
    public String getUserName()                  { return userName; }
    public LocalDate getWorkDate()               { return workDate; }
    public LocalDateTime getClockIn()            { return clockIn; }
    public LocalDateTime getClockOut()           { return clockOut; }
    public Integer getDurationMinutes()          { return durationMinutes; }
    public String getNotes()                     { return notes; }
    public boolean isClockedOut()                { return clockedOut; }
}
