package com.rbac.service;

import com.rbac.dto.TaskDto;
import com.rbac.dto.TaskRequest;
import com.rbac.entity.Task;
import com.rbac.entity.User;
import com.rbac.exception.ResourceNotFoundException;
import com.rbac.repository.TaskRepository;
import com.rbac.repository.UserRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository taskRepo;
    private final UserRepository userRepo;

    public TaskService(TaskRepository taskRepo, UserRepository userRepo) {
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    public Page<TaskDto> getAll(String status, Long assignedTo, int page, int size) {
        Pageable p = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return taskRepo.findFiltered(status, assignedTo, p).map(TaskDto::from);
    }

    public Page<TaskDto> getMine(String email, int page, int size) {
        User user = userRepo.findByEmail(email).orElseThrow();
        Pageable p = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return taskRepo.findByUser(user.getId(), p).map(TaskDto::from);
    }

    public TaskDto findById(Long id) {
        return TaskDto.from(taskRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id)));
    }

    @Transactional
    public TaskDto create(TaskRequest req, String creatorEmail) {
        User creator = userRepo.findByEmail(creatorEmail).orElseThrow();
        User assignee = req.getAssignedToId() != null
            ? userRepo.findById(req.getAssignedToId())
                .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"))
            : null;

        Task t = new Task();
        t.setTitle(req.getTitle());
        t.setDescription(req.getDescription());
        t.setAssignedTo(assignee);
        t.setAssignedBy(creator);
        t.setStatus(Task.Status.TODO);
        if (req.getPriority() != null) t.setPriority(Task.Priority.valueOf(req.getPriority()));
        t.setDueDate(req.getDueDate());
        return TaskDto.from(taskRepo.save(t));
    }

    @Transactional
    public TaskDto update(Long id, TaskRequest req) {
        Task t = taskRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));

        if (req.getTitle()       != null) t.setTitle(req.getTitle());
        if (req.getDescription() != null) t.setDescription(req.getDescription());
        if (req.getStatus()      != null) t.setStatus(Task.Status.valueOf(req.getStatus()));
        if (req.getPriority()    != null) t.setPriority(Task.Priority.valueOf(req.getPriority()));
        if (req.getDueDate()     != null) t.setDueDate(req.getDueDate());

        if (req.getAssignedToId() != null) {
            User assignee = userRepo.findById(req.getAssignedToId())
                .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            t.setAssignedTo(assignee);
        }
        return TaskDto.from(taskRepo.save(t));
    }

    @Transactional
    public void delete(Long id) {
        if (!taskRepo.existsById(id))
            throw new ResourceNotFoundException("Task not found: " + id);
        taskRepo.deleteById(id);
    }
}
