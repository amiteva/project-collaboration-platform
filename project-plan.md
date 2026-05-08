# Project Collaboration Platform — Implementation Plan

## Phase 0 — Technical Decisions (locked)

| Decision | Choice |
|---|---|
| Framework | Next.js App Router |
| Language | JavaScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT in httpOnly cookie |
| UI | MUI |
| State | Redux Toolkit |
| Data fetching | Route Handlers for mutations and protected reads |
| Redux scope | Client state + assignment-required async actions only |

---

## Phase 1 — Project Scaffolding

- Next.js App Router, JavaScript
- Install dependencies: `prisma`, `@prisma/client`, `jsonwebtoken`, `bcryptjs`, `@reduxjs/toolkit`, `react-redux`, `axios`, `@mui/material`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`
- Set up `.env.local` — `DATABASE_URL`, `JWT_SECRET`
- Set up Prisma singleton client (important for Next.js dev mode hot reload)
- Connect to local PostgreSQL

---

## Phase 2 — Data Model

### Schema

**users**
- id, name, email (unique), password_hash, role (`ADMIN` | `USER`), created_at, updated_at

**projects**
- id, name, description, owner_id → users, created_at, updated_at

**project_members**
- id, project_id → projects, user_id → users, role (`OWNER` | `MEMBER`), joined_at
- unique constraint on `(project_id, user_id)`

**tasks**
- id, project_id → projects, title, description, status (`TODO` | `IN_PROGRESS` | `DONE`), assigned_to_user_id → users (nullable), created_by_user_id → users, due_date (nullable), estimated_time (nullable, in hours), created_at, updated_at

**task_comments**
- id, task_id → tasks, user_id → users, content, created_at, updated_at

### Steps
- Define Prisma schema with enums and constraints
- Run `prisma migrate dev`
- Write seed script

---

## Phase 3 — Auth Foundation

- Password hashing with `bcryptjs`
- `POST /api/auth/login` — validate credentials, sign JWT, write to httpOnly cookie
- `POST /api/auth/logout` — server route that clears the cookie, client resets Redux and redirects
- Auth helper: `getAuthUserFromRequest(req)` — decodes and verifies JWT from cookie
- Redirect away from `/login` if already authenticated

---

## Phase 4 — Access Control Foundation

**Middleware** (`middleware.js`) — coarse route guarding only:
- Unauthenticated request to `/dashboard/*` → redirect to `/login`
- Authenticated request to `/login` → redirect to `/dashboard`

**Authorization utility layer** (`src/lib/auth-helpers.js`) — real permission logic lives here:
- `requireAuth(req)` — returns user or throws 401
- `requireProjectMember(req, projectId)` — user must be a member
- `requireProjectOwnerOrAdmin(req, projectId)` — user must be OWNER or ADMIN
- `requireAdmin(req)` — user must have ADMIN role

> Middleware protects routes broadly. Route handlers enforce project-level permissions. Both are required.

---

## Phase 5 — API Layer + Validation

All routes validate input before touching the DB. Invalid input returns `{ error: "..." }` with appropriate status code.

### Auth
- `POST /api/auth/login` — validate email + password present
- `POST /api/auth/logout`

### Projects
- `GET /api/projects` — list projects for current user
- `POST /api/projects` — validate name required; creator becomes OWNER
- `GET /api/projects/[id]` — members only
- `DELETE /api/projects/[id]` — OWNER or ADMIN only

### Members
- `POST /api/projects/[id]/members` — OWNER/ADMIN only; validate userId exists, user not already a member
- `DELETE /api/projects/[id]/members/[userId]` — OWNER/ADMIN only

### Tasks
- `GET /api/projects/[id]/tasks` — members only; optional `?status=` filter
- `POST /api/projects/[id]/tasks` — members only; validate title required, assignee must be a project member
- `PATCH /api/tasks/[id]` — members only; validate status value if provided
- `DELETE /api/tasks/[id]` — task creator or OWNER/ADMIN

### Comments
- `GET /api/tasks/[id]/comments` — project members only
- `POST /api/tasks/[id]/comments` — project members only; validate content not empty
- `DELETE /api/comments/[id]` — comment author or OWNER/ADMIN

### Validation rules
- Empty title/content → fail
- Invalid status value → fail
- Assigning task to non-member → fail
- Duplicate member add → fail (also caught by DB unique constraint)

### Shared API response format
Always return `{ data }` or `{ error }` consistently.

---

## Phase 6 — Redux Integration

### Setup
- Redux provider in a client component wrapper (`src/components/providers.jsx`)
- Dashboard layout wraps children in the provider
- Any page using hooks must be a `"use client"` component

### Slices
- `authSlice` — current user, login/logout actions
- `projectsSlice` — project list, selected project
- `tasksSlice` — tasks for current project, active status filter
- `commentsSlice` — comments for selected task

### Thunks (createAsyncThunk)
- `loginUser`, `logoutUser`
- `fetchProjects`, `createProject`, `deleteProject`
- `fetchProjectDetails`, `addMember`, `removeMember`
- `fetchTasks`, `createTask`, `updateTask`, `deleteTask`
- `fetchComments`, `addComment`, `deleteComment`

> Keep simple local UI state (modal open/closed, form values) in local component state, not Redux.

---

## Phase 7 — UI Pages + Role-Aware UX

Build role-awareness into each page from the start.

### `/login`
- Login form, dispatch `loginUser`, redirect on success

### `/dashboard`
- Overview with user name and role

### `/dashboard/projects`
- Project list (only projects the user is a member of)
- Create project button (any authenticated user)

### `/dashboard/projects/[id]`
- Project info header
- Member list — add/remove member visible only to OWNER/ADMIN
- Task list with status filter (TODO / IN_PROGRESS / DONE)
- Create task form — title, description, assignee, due date, estimated time
- Task cards with expandable comment section
- Add comment form
- Edit/delete task — only for creator, OWNER, or ADMIN
- Delete comment — only for author, OWNER, or ADMIN
- Empty states for no projects, no tasks, no comments
- Forbidden state if user accesses a project they're not a member of

---

## Phase 8 — Polish and Demo Prep

### Seed data

| User | Password | System Role | Project Access |
|---|---|---|---|
| admin@demo.com | password123 | ADMIN | Can access everything |
| alice@demo.com | password123 | USER | OWNER of "Website Redesign" |
| bob@demo.com | password123 | USER | MEMBER of "Website Redesign", OWNER of "API Migration" |
| carol@demo.com | password123 | USER | MEMBER of "API Migration" only |
| dave@demo.com | password123 | USER | MEMBER of "Website Redesign" |

Projects and tasks cover all statuses (TODO, IN_PROGRESS, DONE) with due dates, estimated times, and comments.

### Manual test matrix
- [ ] Login as each user, verify correct project access
- [ ] ADMIN can see and manage all projects
- [ ] MEMBER cannot add/remove other members
- [ ] Task assigned to non-member is rejected
- [ ] Duplicate member add is rejected
- [ ] Status filter works
- [ ] Comments visible only to project members
- [ ] Logout clears cookie and redirects

---

## Running the Project Locally

```bash
# 1. Install dependencies
npm install

# 2. Set up environment (edit .env.local with your PostgreSQL credentials)
cp .env.example .env.local

# 3. Run database migrations
npx prisma migrate dev --name init

# 4. Seed the database
npm run db:seed

# 5. Start the dev server
npm run dev

# 6. (Optional) Open Prisma Studio to browse the database visually
npm run db:studio
```

App runs at: http://localhost:3000
Prisma Studio runs at: http://localhost:5555

---

## Revised Order of Attack

```
Phase 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8
Decisions → Scaffold → DB → Auth → AuthZ → API → Redux → UI → Demo
```
