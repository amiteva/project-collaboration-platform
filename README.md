# Project Collaboration Platform

A full-stack web application for managing projects, tasks, and team collaboration. Built with Next.js, Material UI, Redux Toolkit, and PostgreSQL via Prisma.

## Features

- **Authentication** — JWT-based register/login/logout with bcrypt password hashing
- **Projects** — Create and manage projects; invite or remove team members
- **Tasks** — Create tasks with status tracking (`TODO`, `IN_PROGRESS`, `DONE`), assignees, due dates, and time estimates
- **Comments** — Threaded comments on individual tasks
- **Roles** — Global roles (`ADMIN`, `USER`) and per-project roles (`OWNER`, `MEMBER`)
- **Dashboard** — Overview of your projects and assigned tasks
- **Dark/Light theme** — Persistent theme toggle via Redux

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | Material UI v6 + Emotion |
| State | Redux Toolkit + React-Redux |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Auth | JWT (`jose` / `jsonwebtoken`) + bcryptjs |
| HTTP client | Axios |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL running locally (or a hosted instance)

### Installation

```bash
git clone <repo-url>
cd project-collaboration-platform
npm install
```

### Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/collaboration_platform"
JWT_SECRET="your-super-secret-jwt-key-change-this"
```

### Database Setup

Run migrations and seed the database:

```bash
npm run db:migrate     # apply migrations
npm run db:seed        # seed initial data
```

Other database commands:

```bash
npm run db:studio      # open Prisma Studio (visual DB browser)
npm run db:reset       # reset DB and re-seed
```

### Development

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── api/                  # REST API route handlers
│   │   ├── auth/             # login, register, logout, me
│   │   ├── projects/         # CRUD + members + tasks + preview
│   │   ├── tasks/            # CRUD + comments + copy
│   │   ├── comments/         # comment update/delete
│   │   └── users/            # user listing
│   └── dashboard/            # authenticated pages
│       ├── projects/         # project list + detail + task detail
│       ├── members/          # team members page
│       └── my-profile/       # profile page
├── components/               # shared UI components
├── lib/                      # prisma client, auth helpers, API response utils
├── store/                    # Redux slices (auth, projects, tasks, comments, theme)
└── utils/                    # helper utilities

prisma/
├── schema.prisma             # data models
└── seed.js                   # seed script
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/logout` | Clear auth cookie |
| GET | `/api/auth/me` | Get current user |
| GET/POST | `/api/projects` | List / create projects |
| GET/PATCH/DELETE | `/api/projects/[id]` | Get / update / delete a project |
| GET/POST | `/api/projects/[id]/members` | List / add members |
| DELETE | `/api/projects/[id]/members/[userId]` | Remove a member |
| GET/POST | `/api/projects/[id]/tasks` | List / create tasks |
| GET/PATCH/DELETE | `/api/tasks/[id]` | Get / update / delete a task |
| POST | `/api/tasks/[id]/copy` | Duplicate a task |
| GET | `/api/tasks/my` | Tasks assigned to current user |
| GET/POST | `/api/tasks/[id]/comments` | List / add comments |
| PATCH/DELETE | `/api/comments/[id]` | Edit / delete a comment |
| GET | `/api/users` | List all users |
