package com.rbac.controller;

import com.rbac.dto.TaskDto;
import com.rbac.dto.TaskRequest;
import com.rbac.service.TaskService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('task:read')")
    public ResponseEntity<Page<TaskDto>> all(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long   assignedTo,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(taskService.getAll(status, assignedTo, page, size));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasAuthority('task:read')")
    public ResponseEntity<Page<TaskDto>> mine(Authentication auth,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(taskService.getMine(auth.getName(), page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('task:read')")
    public ResponseEntity<TaskDto> findById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('task:create')")
    public ResponseEntity<TaskDto> create(@RequestBody TaskRequest req, Authentication auth) {
        return ResponseEntity.ok(taskService.create(req, auth.getName()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('task:update')")
    public ResponseEntity<TaskDto> update(@PathVariable Long id, @RequestBody TaskRequest req) {
        return ResponseEntity.ok(taskService.update(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('task:delete')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        taskService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
