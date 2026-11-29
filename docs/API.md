# WorkSphere REST API Documentation

Base URL: `/api/v1`

All protected endpoints require the `Authorization` header:
```http
Authorization: Bearer <jwt_token>
```

---

## Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Verify backend server status |

---

## Authentication (`/api/v1/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new company, default roles (`ADMIN`, `HR`, `EMPLOYEE`), and first admin user in a DB transaction |
| `POST` | `/auth/login` | Public | Authenticate user and return JWT (`userId`, `companyId`, `role`) |
| `GET` | `/auth/me` | Authenticated | Return current authenticated user profile |

---

## Users & Roles (`/api/v1/users`)
| Method | Endpoint | Roles Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/users` | `ADMIN` | Create a new user (`ADMIN`, `HR`, or `EMPLOYEE`) inside the admin's company |
| `GET` | `/users` | `ADMIN`, `HR` | List all users in the company |

---

## Employees (`/api/v1/employees`)
| Method | Endpoint | Roles Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/employees` | `ADMIN`, `HR` | Add an employee (enforces subscription plan limit and creates an audit log) |
| `GET` | `/employees` | All Authenticated | List all employees belonging to the user's company |
| `PATCH` | `/employees/:id` | `ADMIN`, `HR` | Update an employee belonging to the user's company |
| `DELETE` | `/employees/:id` | `ADMIN` | Delete an employee belonging to the user's company |

---

## Attendance (`/api/v1/attendance`)
| Method | Endpoint | Roles Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/attendance/check-in` | All Authenticated | Mark daily check-in (`EMPLOYEE` is restricted to own profile; `ADMIN`/`HR` may specify `employeeId`) |
| `POST` | `/attendance/check-out` | All Authenticated | Mark daily check-out (`EMPLOYEE` is restricted to own profile) |
| `GET` | `/attendance` | All Authenticated | View attendance history (`EMPLOYEE` sees own records; `ADMIN`/`HR` may filter by `?employeeId=`) |

---

## Leave Management (`/api/v1/leaves`)
| Method | Endpoint | Roles Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/leaves` | All Authenticated | Submit a leave request (`EMPLOYEE` is restricted to own profile) |
| `GET` | `/leaves` | All Authenticated | List leave requests (supports optional `?status=PENDING\|APPROVED\|REJECTED`) |
| `PATCH` | `/leaves/:id/status` | `ADMIN`, `HR` | Approve or reject a pending leave request |

---

## Dashboard, Subscriptions & Audit Logs
| Method | Endpoint | Roles Allowed | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/stats` | `ADMIN`, `HR` | Returns `totalEmployees`, `presentToday`, `absentToday`, `pendingLeaves`, and `departmentStats` |
| `GET` | `/subscriptions` | `ADMIN`, `HR` | Get current company subscription plan (`FREE`, `PRO`, `ENTERPRISE`) |
| `PATCH` | `/subscriptions/upgrade` | `ADMIN` | Switch subscription plan and log an audit entry |
| `GET` | `/audit-logs` | `ADMIN` | View the latest 50 audit log entries for the company |
