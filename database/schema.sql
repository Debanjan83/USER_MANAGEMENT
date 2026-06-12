-- ============================================================
--  RBAC User Management Dashboard — Database Schema & Seed
-- ============================================================

CREATE DATABASE IF NOT EXISTS rbac_db;
USE user_management;

-- ── Permissions ────────────────────────────────────────────
CREATE TABLE permissions (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(60)  NOT NULL UNIQUE,   -- e.g. user:create
    description VARCHAR(255)
);

-- ── Roles ──────────────────────────────────────────────────
CREATE TABLE roles (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(60)  NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- ── Role ↔ Permission (many-to-many) ───────────────────────
CREATE TABLE role_permissions (
    role_id       BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role  FOREIGN KEY (role_id)       REFERENCES roles(id)       ON DELETE CASCADE,
    CONSTRAINT fk_rp_perm  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE users (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    email        VARCHAR(150) NOT NULL UNIQUE,
    password     VARCHAR(255) NOT NULL,          -- bcrypt hash
    status       ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    role_id      BIGINT,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
);

-- ============================================================
--  Seed Data
-- ============================================================

-- Permissions
INSERT INTO permissions (name, description) VALUES
  ('user:create', 'Create new users'),
  ('user:read',   'View user list and details'),
  ('user:update', 'Edit existing users'),
  ('user:delete', 'Delete or deactivate users'),
  ('role:manage', 'Create, edit, delete roles and assign permissions');

-- Roles
INSERT INTO roles (name, description) VALUES
  ('Admin',   'Full access — can do everything'),
  ('Manager', 'Can view and edit users, no delete or role management'),
  ('Viewer',  'Read-only access');

-- Role → Permissions
-- Admin: all permissions
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'Admin';

-- Manager: user:create, user:read, user:update
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r
  JOIN permissions p ON p.name IN ('user:create','user:read','user:update')
  WHERE r.name = 'Manager';

-- Viewer: user:read only
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r
  JOIN permissions p ON p.name = 'user:read'
  WHERE r.name = 'Viewer';

-- Default admin user  (password: Admin@1234)
-- bcrypt hash of "Admin@1234" — replace with a freshly generated hash in production
INSERT INTO users (name, email, password, status, role_id) VALUES
  ('Super Admin', 'admin@rbac.dev',
   '$2a$12$TaOhB3PotC9Uf4W0SLdwq.2LXJN0Hd7VhBr1UvD9QFCbmCmJhAhK',
   'ACTIVE',
   (SELECT id FROM roles WHERE name = 'Admin'));
