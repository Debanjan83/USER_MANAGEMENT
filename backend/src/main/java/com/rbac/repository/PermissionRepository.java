package com.rbac.repository;

import com.rbac.entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PermissionRepository extends JpaRepository<Permission, Long> {
    Optional<Permission> findByName(String name);
    // findAllById(Iterable<Long> ids) is inherited from JpaRepository — no need to declare it
}
