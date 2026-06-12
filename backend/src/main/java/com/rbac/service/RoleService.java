package com.rbac.service;

import com.rbac.dto.RoleDto;
import com.rbac.dto.RoleRequest;
import com.rbac.entity.Permission;
import com.rbac.entity.Role;
import com.rbac.exception.ConflictException;
import com.rbac.exception.ResourceNotFoundException;
import com.rbac.repository.PermissionRepository;
import com.rbac.repository.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RoleService {

    private final RoleRepository       roleRepo;
    private final PermissionRepository permRepo;

    public RoleService(RoleRepository roleRepo, PermissionRepository permRepo) {
        this.roleRepo = roleRepo;
        this.permRepo = permRepo;
    }

    public List<RoleDto> findAll() {
        return roleRepo.findAll().stream().map(RoleDto::from).collect(Collectors.toList());
    }

    public RoleDto findById(Long id) {
        return RoleDto.from(roleRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + id)));
    }

    @Transactional
    public RoleDto create(RoleRequest req) {
        if (roleRepo.existsByName(req.getName()))
            throw new ConflictException("Role already exists: " + req.getName());

        Role role = new Role();
        role.setName(req.getName());
        role.setDescription(req.getDescription());
        role.setPermissions(resolvePermissions(req.getPermissionIds()));
        return RoleDto.from(roleRepo.save(role));
    }

    @Transactional
    public RoleDto update(Long id, RoleRequest req) {
        Role role = roleRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + id));

        if (req.getName()        != null) role.setName(req.getName());
        if (req.getDescription() != null) role.setDescription(req.getDescription());
        if (req.getPermissionIds() != null) role.setPermissions(resolvePermissions(req.getPermissionIds()));

        return RoleDto.from(roleRepo.save(role));
    }

    @Transactional
    public RoleDto assignPermissions(Long id, List<Long> permissionIds) {
        Role role = roleRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + id));
        role.setPermissions(resolvePermissions(permissionIds));
        return RoleDto.from(roleRepo.save(role));
    }

    @Transactional
    public void delete(Long id) {
        if (!roleRepo.existsById(id))
            throw new ResourceNotFoundException("Role not found: " + id);
        roleRepo.deleteById(id);
    }

    private Set<Permission> resolvePermissions(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return new HashSet<>();
        return new HashSet<>(permRepo.findAllById(ids));
    }
}
