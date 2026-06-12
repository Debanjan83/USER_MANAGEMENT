package com.rbac.repository;

import com.rbac.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.assignedTo.id = :uid OR t.assignedBy.id = :uid")
    Page<Task> findByUser(@Param("uid") Long userId, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE " +
           "(:status IS NULL OR CAST(t.status AS string) = :status) AND " +
           "(:assignedTo IS NULL OR t.assignedTo.id = :assignedTo)")
    Page<Task> findFiltered(@Param("status")     String status,
                             @Param("assignedTo") Long   assignedTo,
                             Pageable pageable);
}
