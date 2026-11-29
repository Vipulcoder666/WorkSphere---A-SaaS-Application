# WorkSphere – Multi-Tenant HR Management SaaS

WorkSphere is a production-structured, multi-tenant HR Management SaaS platform where multiple companies can register and manage their employees, daily attendance, leave requests, team roles, subscriptions, and audit logs within a single isolated application.

## Architecture Overview

```text
Browser ──▶ Nginx (Port 80) ──┬──▶ React + Tailwind SPA (Static Build)
                              └──▶ /api/* ──▶ Express REST API (Port 5000)
                                                    │
                                              Prisma ORM
                                                    │
                                            PostgreSQL 16 (Private Docker Volume)
```

### Multi-Tenancy & Security
- **Strict Tenant Isolation:** Every tenant-owned record (`roles`, `users`, `employees`, `attendance`, `leave_requests`, `subscriptions`, `audit_logs`) is scoped by `companyId`.
- **Zero-Trust Backend:** `companyId` is always extracted from the verified JWT payload (`req.user.companyId`), never trusted from request bodies.
- **RBAC:** Role-Based Access Control (`ADMIN`, `HR`, `EMPLOYEE`) enforced via `authenticate` and `authorize` middlewares, including self-service restrictions for `EMPLOYEE` accounts.
- **Validation & Hashing:** Request payloads validated with `Zod`; passwords hashed with `bcrypt`.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Axios, React Router, Lucide Icons
- **Backend:** Node.js 22, Express.js (Controller-Service architecture), Prisma ORM, Zod, JWT, bcrypt
- **Database:** PostgreSQL 16
- **Testing & CI:** Jest, Supertest, GitHub Actions (`.github/workflows/ci.yml`)
- **DevOps:** Docker, Docker Compose, Nginx

## Folder Structure

```text
WorkSphere/
├── .github/workflows/ci.yml   # Automated backend tests, frontend build & Docker build
├── backend/
│   ├── prisma/                # Prisma schema & PostgreSQL migrations
│   ├── src/
│   │   ├── config/            # Prisma client singleton
│   │   ├── controllers/       # HTTP request/response handlers
│   │   ├── middleware/        # JWT authentication & RBAC authorization
│   │   ├── routes/            # Express API routes
│   │   ├── services/          # Business logic & Prisma queries
│   │   ├── utils/             # Shared helpers (e.g. employee self-resolution)
│   │   ├── app.js             # Express app configuration
│   │   └── server.js          # HTTP server entry point
│   ├── tests/                 # Jest + Supertest API tests
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/        # Layout, ProtectedRoute
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # Dashboard, Employees, Attendance, Leaves, Team, Settings
│   │   └── services/          # Axios instance with JWT interceptor
│   ├── nginx.conf
│   └── Dockerfile
├── docs/                      # API, Database, and Deployment documentation
└── docker-compose.yml
```

## Quick Start (Docker Compose – Recommended)

```bash
docker compose up --build
```

- Application UI: `http://localhost`
- Backend Health Check: `http://localhost:5000/health`

## Local Development Setup (Without Docker)

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL and JWT_SECRET in .env
npm install
npx prisma migrate dev
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3. Run Automated Tests
```bash
cd backend
npm test
```

## Documentation

- [API Documentation](./docs/API.md)
- [Database Architecture](./docs/DATABASE.md)
- [Cloud Deployment Guide (AWS & Render)](./docs/DEPLOYMENT.md)
