# WorkSphere Database Architecture

WorkSphere uses **PostgreSQL 16** managed via **Prisma ORM** with schema-level constraints and multi-tenant indexing.

## Core Multi-Tenancy Principle

Every tenant-owned table includes a `companyId` foreign key referencing `companies.id` with `onDelete: Cascade`. All application queries filter by `req.user.companyId` extracted from the verified JWT.

## Tables (8 Models)

1. **`companies`**: Tenant root entity (`id`, `name`, `email`, `Industry`, `IsActive`).
2. **`roles`**: Per-company roles (`ADMIN`, `HR`, `EMPLOYEE`) with `@@unique([name, companyId])`.
3. **`users`**: Login accounts (`email`, `passwordHash`, `fullName`, `companyId`, `roleId`).
4. **`employees`**: HR directory (`firstName`, `lastName`, `email`, `department`, `designation`, `companyId`) with `@@unique([email, companyId])`.
5. **`attendance`**: Daily attendance (`date @db.Date`, `checkIn`, `checkOut`, `status`) with `@@unique([employeeId, date])` and `@@index([companyId, date])`.
6. **`leave_requests`**: Leave applications (`leaveType`, `startDate`, `endDate`, `reason`, `status`) with `@@index([companyId, status])`.
7. **`subscriptions`**: One-to-one per company (`plan`: `FREE`/`PRO`/`ENTERPRISE`, `status`, `maxEmployees`).
8. **`audit_logs`**: Immutable activity trail (`action`, `entity`, `entityId`, `details`, `companyId`, `userId`) with `@@index([companyId, createdAt])`.

## Migrations

All schema changes are tracked in `backend/prisma/migrations/` and applied automatically in Docker via:
```bash
npx prisma migrate deploy
```
