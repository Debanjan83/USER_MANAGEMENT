-- ============================================================
--  RBAC v2 — Attendance, Tasks, Chat additions
--  Run this AFTER schema.sql
-- ============================================================
USE user_management;

-- ── New permissions ────────────────────────────────────────
INSERT INTO permissions (name, description) VALUES
  ('attendance:mark', 'Clock in and clock out'),
  ('attendance:view', 'View all attendance records'),
  ('task:create',     'Create and assign tasks'),
  ('task:read',       'View tasks'),
  ('task:update',     'Update task details and status'),
  ('task:delete',     'Delete tasks'),
  ('chat:access',     'Access chat rooms and messaging');

-- ── Grant new permissions to roles ────────────────────────
-- Admin gets everything new
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p
  WHERE r.name = 'Admin'
    AND p.name IN ('attendance:mark','attendance:view','task:create',
                   'task:read','task:update','task:delete','chat:access');

-- Manager
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p
  WHERE r.name = 'Manager'
    AND p.name IN ('attendance:mark','attendance:view',
                   'task:create','task:read','task:update','chat:access');

-- Viewer
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p
  WHERE r.name = 'Viewer'
    AND p.name IN ('attendance:mark','task:read','chat:access');

-- ── Attendance ─────────────────────────────────────────────
CREATE TABLE attendance (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT NOT NULL,
    work_date        DATE NOT NULL,
    clock_in         DATETIME NOT NULL,
    clock_out        DATETIME NULL,
    duration_minutes INT NULL,
    notes            VARCHAR(500),
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_att_user    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_att_user_dt UNIQUE (user_id, work_date)
);

-- ── Tasks ──────────────────────────────────────────────────
CREATE TABLE tasks (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    assigned_to BIGINT NULL,
    assigned_by BIGINT NOT NULL,
    status      ENUM('TODO','IN_PROGRESS','DONE','CANCELLED') NOT NULL DEFAULT 'TODO',
    priority    ENUM('LOW','MEDIUM','HIGH')                   NOT NULL DEFAULT 'MEDIUM',
    due_date    DATE NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_task_assignee FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_task_creator  FOREIGN KEY (assigned_by) REFERENCES users(id)
);

-- ── Chat rooms ─────────────────────────────────────────────
CREATE TABLE chat_rooms (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    type       ENUM('DIRECT','GROUP') NOT NULL DEFAULT 'GROUP',
    created_by BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_room_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

-- ── Room members (many-to-many) ────────────────────────────
CREATE TABLE chat_room_members (
    room_id   BIGINT NOT NULL,
    user_id   BIGINT NOT NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (room_id, user_id),
    CONSTRAINT fk_mbr_room FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_mbr_user FOREIGN KEY (user_id) REFERENCES users(id)       ON DELETE CASCADE
);

-- ── Messages ───────────────────────────────────────────────
CREATE TABLE messages (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_id   BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    content   TEXT NOT NULL,
    sent_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_room   FOREIGN KEY (room_id)   REFERENCES chat_rooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id)
);

-- Seed a General chat room with the admin as creator/member
INSERT INTO chat_rooms (name, type, created_by) VALUES
  ('General', 'GROUP', (SELECT id FROM users WHERE email = 'admin@rbac.dev'));

INSERT INTO chat_room_members (room_id, user_id)
  SELECT cr.id, u.id FROM chat_rooms cr, users u
  WHERE cr.name = 'General' AND u.email = 'admin@rbac.dev';
