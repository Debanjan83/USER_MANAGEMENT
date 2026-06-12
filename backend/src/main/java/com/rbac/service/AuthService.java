package com.rbac.service;

import com.rbac.dto.JwtResponse;
import com.rbac.dto.LoginRequest;
import com.rbac.dto.SignupRequest;
import com.rbac.dto.UserDto;
import com.rbac.entity.Role;
import com.rbac.entity.User;
import com.rbac.exception.ConflictException;
import com.rbac.repository.RoleRepository;
import com.rbac.repository.UserRepository;
import com.rbac.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
public class AuthService {

    private final AuthenticationManager authManager;
    private final UserRepository        userRepo;
    private final RoleRepository        roleRepo;
    private final PasswordEncoder       encoder;
    private final JwtUtils              jwtUtils;

    public AuthService(AuthenticationManager authManager, UserRepository userRepo,
                       RoleRepository roleRepo, PasswordEncoder encoder, JwtUtils jwtUtils) {
        this.authManager = authManager;
        this.userRepo    = userRepo;
        this.roleRepo    = roleRepo;
        this.encoder     = encoder;
        this.jwtUtils    = jwtUtils;
    }

    @Transactional
    public UserDto signup(SignupRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new ConflictException("Email already registered: " + req.getEmail());

        Role viewerRole = roleRepo.findByName("Viewer")
            .orElseGet(() -> roleRepo.findAll().stream().findFirst()
                .orElseThrow(() -> new RuntimeException("No roles found in DB")));

        User user = User.builder()
            .name(req.getName())
            .email(req.getEmail())
            .password(encoder.encode(req.getPassword()))
            .status(User.Status.ACTIVE)
            .role(viewerRole)
            .build();

        return UserDto.from(userRepo.save(user));
    }

    public JwtResponse login(LoginRequest req) {
        Authentication auth = authManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(auth);
        String token = jwtUtils.generateToken(auth);

        User user = userRepo.findByEmail(req.getEmail()).orElseThrow();

        return JwtResponse.builder()
            .token(token)
            .id(user.getId())
            .name(user.getName())
            .email(user.getEmail())
            .role(user.getRole() != null ? user.getRole().getName() : null)
            .permissions(auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet()))
            .build();
    }
}
