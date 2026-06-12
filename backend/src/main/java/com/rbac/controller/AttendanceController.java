package com.rbac.controller;

import com.rbac.dto.AttendanceDto;
import com.rbac.service.AttendanceService;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/clock-in")
    @PreAuthorize("hasAuthority('attendance:mark')")
    public ResponseEntity<AttendanceDto> clockIn(Authentication auth,
                                                  @RequestBody(required = false) Map<String,String> body) {
        String notes = body != null ? body.get("notes") : null;
        return ResponseEntity.ok(attendanceService.clockIn(auth.getName(), notes));
    }

    @PostMapping("/clock-out")
    @PreAuthorize("hasAuthority('attendance:mark')")
    public ResponseEntity<AttendanceDto> clockOut(Authentication auth) {
        return ResponseEntity.ok(attendanceService.clockOut(auth.getName()));
    }

    @GetMapping("/today")
    @PreAuthorize("hasAuthority('attendance:mark')")
    public ResponseEntity<?> today(Authentication auth) {
        Optional<AttendanceDto> today = attendanceService.getToday(auth.getName());
        return ResponseEntity.ok(today.orElse(null));
    }

    @GetMapping("/my-history")
    @PreAuthorize("hasAuthority('attendance:mark')")
    public ResponseEntity<Page<AttendanceDto>> myHistory(
            Authentication auth,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(attendanceService.getMyHistory(auth.getName(), page, size));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('attendance:view')")
    public ResponseEntity<Page<AttendanceDto>> all(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(attendanceService.getAll(userId, from, to, page, size));
    }
}
