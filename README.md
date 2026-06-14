# 🛡️ RBAC User Management Dashboard — v2

Full-stack **User Management Access Control** system with **Attendance tracking**, **Real-time Chat** (WebSocket), and **Task Management**.

---

## ✨ Features

| Module | Details |
|--------|---------|
| 🔐 Auth | JWT login/signup, BCrypt passwords |
| 👥 Users | CRUD with search & pagination |
| 🏷️ Roles | Manage roles & assign permissions |
| 🕐 Attendance | Clock in/out, duration tracking, history |
| ✅ Tasks | Kanban board, assign to users, priority & due dates |
| 💬 Chat | Real-time WebSocket messaging, group & direct rooms |

---

## 🏗️ Tech Stack

```
Frontend  →  React 18 + Vite + Tailwind CSS + STOMP.js (WebSocket)
Backend   →  Spring Boot 3.3, Spring Security, Spring Data JPA, Spring WebSocket
Database  →  MySQL 8
Auth      →  JWT (jjwt 0.12), BCrypt strength 12
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Java JDK | 17+ |
| Maven | 3.9+ |
| Node.js | 18+ |
| MySQL | 8.0+ |

---

## 🚀 Setup — Step by Step

### Step 1 — Database

```bash
mysql -u root -p

# Initial schema (users, roles, permissions)
source /path/to/rbac-project/database/schema.sql

# v2 additions (attendance, tasks, chat)
source /path/to/rbac-project/database/schema_v2.sql
```

Verify everything was created:
```sql
USE rbac_db;
SHOW TABLES;
-- Should show: users, roles, permissions, role_permissions,
--              attendance, tasks, chat_rooms, chat_room_members, messages
```

---

### Step 2 — Backend

```bash
cd rbac-project/backend
```

Set environment variables (or edit `application.properties` directly):
```bash
# Windows
set DB_USERNAME=root
set DB_PASSWORD=your_password
set JWT_SECRET=dGhpcyBpcyBhIHN1cGVyIHNlY3JldCBrZXkgZm9yIHJiYWMhMTIz

# Mac/Linux
export DB_USERNAME=root
export DB_PASSWORD=your_password
export JWT_SECRET=dGhpcyBpcyBhIHN1cGVyIHNlY3JldCBrZXkgZm9yIHJiYWMhMTIz
```

Build and run:
```bash
mvn clean package -DskipTests
mvn spring-boot:run
```

Backend starts on → **http://localhost:8080**

---

### Step 3 — Frontend

```bash
cd rbac-project/frontend
npm install
npm run dev
```

Frontend starts on → **http://localhost:5173**

---

## 🔑 Default Credentials

```
Email:     admin@rbac.dev
Password:  Admin@1234
Role:      Admin (all permissions)
```

---

## 🔌 All API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/signup` | — | Register (gets Viewer role) |
| POST | `/auth/login` | — | Returns JWT |
| POST | `/auth/logout` | ✓ | Client drops token |
| GET | `/auth/me` | ✓ | Current user + permissions |

### Users
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | `/users?search=&page=0&size=10` | `user:read` |
| POST | `/users` | `user:create` |
| PUT | `/users/{id}` | `user:update` |
| DELETE | `/users/{id}` | `user:delete` |

### Roles & Permissions
| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | `/roles` | `user:read` |
| POST | `/roles` | `role:manage` |
| PUT | `/roles/{id}` | `role:manage` |
| PUT | `/roles/{id}/permissions` | `role:manage` |
| DELETE | `/roles/{id}` | `role:manage` |
| GET | `/permissions` | `user:read` |

### Attendance
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/attendance/clock-in` | `attendance:mark` | Clock in for today |
| POST | `/attendance/clock-out` | `attendance:mark` | Clock out for today |
| GET | `/attendance/today` | `attendance:mark` | Today's record |
| GET | `/attendance/my-history` | `attendance:mark` | Own paginated history |
| GET | `/attendance?userId=&from=&to=` | `attendance:view` | All records (managers+) |

### Tasks
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/tasks?status=&assignedTo=` | `task:read` | All tasks (filtered) |
| GET | `/tasks/mine` | `task:read` | Tasks assigned to/by me |
| POST | `/tasks` | `task:create` | Create & assign task |
| PUT | `/tasks/{id}` | `task:update` | Update task / change status |
| DELETE | `/tasks/{id}` | `task:delete` | Delete task |

### Chat (REST)
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/chat/rooms` | `chat:access` | Rooms I belong to |
| POST | `/chat/rooms` | `chat:access` | Create room |
| GET | `/chat/rooms/{id}/messages` | `chat:access` | Message history |
| POST | `/chat/rooms/{id}/members/{uid}` | `chat:access` | Add member |

### Chat (WebSocket / STOMP)
```
Connect endpoint:  ws://localhost:8080/ws  (with SockJS fallback)
Connect header:    Authorization: Bearer <jwt-token>

Send message:      /app/chat/{roomId}       → { "content": "Hello!" }
Subscribe to room: /topic/room/{roomId}     ← receives MessageDto in real-time
```

---

## 🎭 Role Permission Matrix

| Permission | Admin | Manager | Viewer |
|------------|:-----:|:-------:|:------:|
| `user:read` | ✅ | ✅ | ✅ |
| `user:create` | ✅ | ✅ | ❌ |
| `user:update` | ✅ | ✅ | ❌ |
| `user:delete` | ✅ | ❌ | ❌ |
| `role:manage` | ✅ | ❌ | ❌ |
| `attendance:mark` | ✅ | ✅ | ✅ |
| `attendance:view` | ✅ | ✅ | ❌ |
| `task:create` | ✅ | ✅ | ❌ |
| `task:read` | ✅ | ✅ | ✅ |
| `task:update` | ✅ | ✅ | ❌ |
| `task:delete` | ✅ | ❌ | ❌ |
| `chat:access` | ✅ | ✅ | ✅ |

---

## 💬 How WebSocket Chat Works

```
1. Frontend connects to /ws via SockJS
2. STOMP CONNECT frame sends JWT in "Authorization" header
3. WebSocketAuthInterceptor validates JWT → sets Principal
4. User subscribes to /topic/room/{roomId}
5. User publishes to /app/chat/{roomId} with { content: "..." }
6. ChatController.handleMessage() saves to DB via ChatService
7. SimpMessagingTemplate broadcasts MessageDto to /topic/room/{roomId}
8. All subscribers in that room receive it instantly
```

---

## 🛠️ Troubleshooting

**WebSocket not connecting** — Check browser console. The `/ws/**` path is permitted in SecurityConfig without JWT. The JWT is validated inside the STOMP CONNECT frame by `WebSocketAuthInterceptor`.

**`attendance:mark` 403** — Run `schema_v2.sql`. The new permissions must be inserted and assigned to roles before they work.

**Tasks not showing** — Make sure you ran both SQL scripts. The `tasks` table is created in `schema_v2.sql`.

**Chat rooms empty** — `schema_v2.sql` seeds one "General" room with the admin as member. Other users need to be added via the "+" button in the chat sidebar.

---

*Spring Boot 3.3 + React 18 + Tailwind CSS + WebSocket (STOMP)*
