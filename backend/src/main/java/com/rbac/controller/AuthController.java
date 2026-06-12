package com.rbac.controller;

import com.rbac.dto.JwtResponse;
import com.rbac.dto.LoginRequest;
import com.rbac.dto.SignupRequest;
import com.rbac.dto.UserDto;
import com.rbac.entity.User;
import com.rbac.repository.UserRepository;
import com.rbac.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService    authService;
    private final UserRepository userRepo;

    public AuthController(AuthService authService, UserRepository userRepo) {
        this.authService = authService;
        this.userRepo    = userRepo;
    }

    @PostMapping("/signup")
    public ResponseEntity<UserDto> signup(@Valid @RequestBody SignupRequest req) {
        return ResponseEntity.ok(authService.signup(req));
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<JwtResponse> me(Authentication auth) {
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        JwtResponse response = new JwtResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole() != null ? user.getRole().getName() : null);
        response.setPermissions(auth.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority).collect(Collectors.toSet()));
        return ResponseEntity.ok(response);
    }
}
