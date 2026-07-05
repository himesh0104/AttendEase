# AttendEase

![AttendEase Cover](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

AttendEase is a robust, SPPU-compliant attendance management system designed for multi-tenant colleges. It streamlines attendance tracking, leave requests, and academic analytics for students, faculty, and administrators.

## Features

- **Multi-Tenant Architecture**: Supports multiple colleges under a single deployment instance.
- **SPPU Compliance**: Built-in logic for Pune University (SPPU) regulations, including the 75% attendance rule and condonation alerts (65%-75%).
- **Secure QR Attendance**: Time-based, HMAC-signed QR codes to prevent forgery and unauthorized attendance scanning.
- **Role-Based Access Control (RBAC)**: Strict role separation between Admin, Faculty, and Student users to prevent IDOR and unauthorized access.
- **Dynamic Curriculum**: Real-time integration of SPPU courses for streamlined class creation.
- **Analytics & Reporting**: Comprehensive dashboards for students to track safety margins ("classes needed to be safe", "classes can safely miss").

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Chart.js
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL (via Supabase)
- **Security**: JWT Authentication, HMAC QR Signing, bcryptjs, Zod input validation
- **Logging**: Pino structured logging

## Known Limitations & Follow-ups

- **Mobile App Parity (`attendease-mobile/`)**: The Expo mobile app currently lacks parity with the newly implemented HMAC QR security, Zod validation, and backend route protections. It is out of scope for the current production upgrade and will require updates in a follow-up PR before use.
- **Error Monitoring (Sentry)**: Unhandled promise rejections and `SIGTERM` errors during active requests are logged via Pino but do not surface in a centralized dashboard. Sentry integration is planned for a future sprint.
- **Password Reset Flow**: Students currently have no self-serve recovery path for forgotten passwords and must ping administrators. A full `forgot-password` flow utilizing Resend or Nodemailer will be shipped in a future update.

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/himesh0104/AttendEase.git
   cd AttendEase
   ```

2. **Backend Setup**
   ```bash
   cd attendease-backend
   npm install
   cp .env.example .env
   # Update .env with your DATABASE_URL, DIRECT_URL, JWT_SECRET, etc.
   npx prisma migrate dev
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd AttendEase
   npm install
   cp .env.example .env.local
   # Ensure VITE_API_URL points to the backend
   npm run dev
   ```

## Architecture Notes

- **Idempotency**: Attendance marking uses Prisma `upsert` and database-level `@@unique([student_id, qrSessionId])` constraints to eliminate race conditions during concurrent scans.
- **Graceful Shutdown**: The backend captures `SIGINT`/`SIGTERM` to allow ongoing connections to drain before tearing down the Prisma client and exiting.
