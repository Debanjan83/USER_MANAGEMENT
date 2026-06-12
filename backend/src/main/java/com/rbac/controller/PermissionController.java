package com.rbac.controller;

import com.rbac.dto.PermissionDto;
import com.rbac.repository.PermissionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/permissions")
public class PermissionController {

    private final PermissionRepository permRepo;

    public PermissionController(PermissionRepository permRepo) {
        this.permRepo = permRepo;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('role:manage') or hasAuthority('user:read')")
    public ResponseEntity<List<PermissionDto>> list() {
        return ResponseEntity.ok(
            permRepo.findAll().stream().map(PermissionDto::from).collect(Collectors.toList())
        );
    }
}
