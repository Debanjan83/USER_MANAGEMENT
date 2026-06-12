package com.rbac.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id","work_date"}))
public class Attendance {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "work_date", nullable = false)
    private LocalDate workDate;

    @Column(name = "clock_in", nullable = false)
    private LocalDateTime clockIn;

    @Column(name = "clock_out")
    private LocalDateTime clockOut;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(length = 500)
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Attendance() {}

    // getters & setters
    public Long getId()                              { return id; }
    public void setId(Long id)                       { this.id = id; }
    public User getUser()                            { return user; }
    public void setUser(User user)                   { this.user = user; }
    public LocalDate getWorkDate()                   { return workDate; }
    public void setWorkDate(LocalDate workDate)      { this.workDate = workDate; }
    public LocalDateTime getClockIn()                { return clockIn; }
    public void setClockIn(LocalDateTime clockIn)    { this.clockIn = clockIn; }
    public LocalDateTime getClockOut()               { return clockOut; }
    public void setClockOut(LocalDateTime clockOut)  { this.clockOut = clockOut; }
    public Integer getDurationMinutes()              { return durationMinutes; }
    public void setDurationMinutes(Integer d)        { this.durationMinutes = d; }
    public String getNotes()                         { return notes; }
    public void setNotes(String notes)               { this.notes = notes; }
    public LocalDateTime getCreatedAt()              { return createdAt; }
}
