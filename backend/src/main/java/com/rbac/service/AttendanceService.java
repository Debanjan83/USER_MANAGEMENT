package com.rbac.service;

import com.rbac.dto.AttendanceDto;
import com.rbac.entity.Attendance;
import com.rbac.entity.User;
import com.rbac.exception.ConflictException;
import com.rbac.exception.ResourceNotFoundException;
import com.rbac.repository.AttendanceRepository;
import com.rbac.repository.UserRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepo;
    private final UserRepository       userRepo;

    public AttendanceService(AttendanceRepository attendanceRepo, UserRepository userRepo) {
        this.attendanceRepo = attendanceRepo;
        this.userRepo       = userRepo;
    }

    @Transactional
    public AttendanceDto clockIn(String email, String notes) {
        User user = userRepo.findByEmail(email).orElseThrow();
        LocalDate today = LocalDate.now();

        if (attendanceRepo.existsByUserIdAndWorkDate(user.getId(), today))
            throw new ConflictException("Already clocked in today");

        Attendance a = new Attendance();
        a.setUser(user);
        a.setWorkDate(today);
        a.setClockIn(LocalDateTime.now());
        a.setNotes(notes);
        return AttendanceDto.from(attendanceRepo.save(a));
    }

    @Transactional
    public AttendanceDto clockOut(String email) {
        User user = userRepo.findByEmail(email).orElseThrow();
        LocalDate today = LocalDate.now();

        Attendance a = attendanceRepo.findByUserIdAndWorkDate(user.getId(), today)
            .orElseThrow(() -> new ResourceNotFoundException("No clock-in found for today"));

        if (a.getClockOut() != null)
            throw new ConflictException("Already clocked out today");

        LocalDateTime now = LocalDateTime.now();
        a.setClockOut(now);
        a.setDurationMinutes((int) ChronoUnit.MINUTES.between(a.getClockIn(), now));
        return AttendanceDto.from(attendanceRepo.save(a));
    }

    public Optional<AttendanceDto> getToday(String email) {
        User user = userRepo.findByEmail(email).orElseThrow();
        return attendanceRepo.findByUserIdAndWorkDate(user.getId(), LocalDate.now())
            .map(AttendanceDto::from);
    }

    public Page<AttendanceDto> getMyHistory(String email, int page, int size) {
        User user = userRepo.findByEmail(email).orElseThrow();
        Pageable p = PageRequest.of(page, size);
        return attendanceRepo.findByUserIdOrderByWorkDateDesc(user.getId(), p)
            .map(AttendanceDto::from);
    }

    public Page<AttendanceDto> getAll(Long userId, LocalDate from, LocalDate to, int page, int size) {
        Pageable p = PageRequest.of(page, size);
        return attendanceRepo.findFiltered(userId, from, to, p).map(AttendanceDto::from);
    }
}
