# AttendEase Project Overview

## 1. Introduction
**AttendEase** is a comprehensive, production-ready SaaS platform built for academic institutions. It bridges the gap between traditional attendance tracking and predictive academic success by providing an ecosystem of tools for students, faculty, and administrators. 

At its core, the system utilizes secure, geolocation-validated QR scanning for attendance marking, but extends far beyond simple tracking. The platform includes a robust AI engine for risk prediction, natural language queries, and attendance scenario simulations.

---

## 2. Technical Ecosystem
The platform is built as a monorepo consisting of three primary modules:

### 2.1 Backend (`attendease-backend`)
- **Framework**: Express.js (Node.js)
- **Database**: PostgreSQL
- **ORM**: Prisma 5.x
- **Architecture**: A strictly decoupled **Service Layer Pattern**. Controllers serve exclusively as thin HTTP wrappers, while business logic, database queries, and analytics are isolated inside pure JavaScript service classes (`student.service.js`, `faculty.service.js`, `admin.service.js`).
- **Validation**: Strict schema validation using **Zod** on all incoming requests. The API standardizes on returning `422 Unprocessable Entity` for bad requests and uses a global Express error handler to manage custom `ApiError` instances.
- **Authentication**: A secure Dual-JWT strategy. Web clients receive an `HttpOnly`, `Secure` cookie to mitigate XSS attacks, while Mobile clients negotiate payload-based JSON Web Tokens via an `X-Client-Type: mobile` header.

### 2.2 Web Frontend (`AttendEase`)
- **Framework**: React (Vite)
- **Styling**: Vanilla CSS with modern, responsive utility patterns.
- **Network Client**: A highly modularized `axios` implementation split into domain-specific APIs (`authApi.js`, `studentApi.js`, etc.) with configured interceptors that natively support secure `withCredentials: true` transmission.
- **Key Features**: Live dashboards, real-time heatmaps, interactive What-If simulators, and copilot chat interfaces.

### 2.3 Mobile App (`attendease-mobile`)
- **Framework**: React Native (Expo)
- **Primary Use Case**: Designed for on-the-go students. Facilitates real-time, geolocation-validated QR scanning directly from the device's camera.
- **Network Client**: Uses standardized mobile API clients configured to store and send JWTs via the `Authorization` header.

---

## 3. Core Features

### Attendance & Logistics
- **QR Code Verification**: Faculty dynamically generate expiring QR sessions. Students scan the code, and the system atomically verifies attendance, relying on Postgres unique constraints to prevent race conditions or duplicate entries.
- **Leave Management**: Fully digitized workflow for requesting and approving leaves of absence.
- **Paginated History**: Infinite-scroll style access to massive historical attendance logs.

### Artificial Intelligence & Analytics
- **What-If Simulator**: Students can project future attendance metrics ("What happens if I miss the next two classes?").
- **Risk Engine**: Identifies students at risk of falling below mandatory attendance thresholds (e.g., 75% debarment rules).
- **Natural Language Search**: Admin dashboard supports searching complex datasets using conversational queries.
- **High-Performance Aggregations**: All analytics (day-of-week trends, monthly rollups, course distributions) are pushed down to the PostgreSQL database layer using `GROUP BY` and `$queryRaw` statements to guarantee OOM-safe execution regardless of scale.

---

## 4. Production Security & Stability
The system was recently overhauled in a comprehensive **Production Remediation Pass**:
- **Data Integrity**: Enforced compound `@@unique([student_id, qrSessionId])` constraints directly inside Postgres to eliminate software-layer race conditions.
- **Type Safety**: Converted generic database string fields (like `role`) into strict Postgres Enums.
- **Graceful Error Handling**: Replaced hardcoded status codes with centralized exception boundaries (`ApiError`) and global middleware.
- **Security Hardening**: Enforced 401 Unauthorized fallbacks across the board, removing legacy bypasses and securely bridging authentication across separate client platforms.
