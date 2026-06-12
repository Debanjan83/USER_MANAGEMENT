package com.rbac.repository;

import com.rbac.entity.Attendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    Optional<Attendance> findByUserIdAndWorkDate(Long userId, LocalDate date);

    boolean existsByUserIdAndWorkDate(Long userId, LocalDate date);

    Page<Attendance> findByUserIdOrderByWorkDateDesc(Long userId, Pageable pageable);

    @Query("SELECT a FROM Attendance a WHERE " +
           "(:userId IS NULL OR a.user.id = :userId) AND " +
           "(:from IS NULL OR a.workDate >= :from) AND " +
           "(:to   IS NULL OR a.workDate <= :to) " +
           "ORDER BY a.workDate DESC")
    Page<Attendance> findFiltered(@Param("userId") Long userId,
                                  @Param("from")   LocalDate from,
                                  @Param("to")     LocalDate to,
                                  Pageable pageable);
}
