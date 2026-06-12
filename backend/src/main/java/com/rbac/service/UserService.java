package com.rbac.service;

import com.rbac.dto.UserDto;
import com.rbac.dto.UserRequest;
import com.rbac.entity.Role;
import com.rbac.entity.User;
import com.rbac.exception.ConflictException;
import com.rbac.exception.ResourceNotFoundException;
import com.rbac.repository.RoleRepository;
import com.rbac.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class UserService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final PasswordEncoder encoder;

    public UserService(UserRepository userRepo, RoleRepository roleRepo, PasswordEncoder encoder) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.encoder  = encoder;
    }

    public Page<UserDto> list(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        String term = (search == null) ? "" : search.trim();
        return userRepo.findBySearchTerm(term, pageable).map(UserDto::from);
    }

    public UserDto findById(Long id) {
        return UserDto.from(userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id)));
    }

    @Transactional
    public UserDto create(UserRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new ConflictException("Email already registered");

        Role role = req.getRoleId() == null ? null :
            roleRepo.findById(req.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + req.getRoleId()));

        User user = User.builder()
            .name(req.getName())
            .email(req.getEmail())
            .password(encoder.encode(req.getPassword()))
            .status(User.Status.ACTIVE)
            .role(role)
            .build();

        return UserDto.from(userRepo.save(user));
    }

    @Transactional
    public UserDto update(Long id, UserRequest req) {
        User user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        if (req.getName() != null)   user.setName(req.getName());
        if (req.getStatus() != null) user.setStatus(User.Status.valueOf(req.getStatus()));
        if (StringUtils.hasText(req.getPassword())) user.setPassword(encoder.encode(req.getPassword()));

        if (req.getRoleId() != null) {
            Role role = roleRepo.findById(req.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + req.getRoleId()));
            user.setRole(role);
        }
        return UserDto.from(userRepo.save(user));
    }

    @Transactional
    public void delete(Long id) {
        if (!userRepo.existsById(id))
            throw new ResourceNotFoundException("User not found: " + id);
        userRepo.deleteById(id);
    }
}
