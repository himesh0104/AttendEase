<div align="center">

# 🎓 AttendEase

### AI-Powered Attendance Management Platform

*A production-grade SaaS platform for intelligent attendance tracking, risk prediction, and academic success.*

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)

</div>

---

## ✨ Features

### 🤖 AI-Powered Intelligence
| Feature | Description |
|---------|-------------|
| **Copilot Chat** | Natural language AI assistant with conversation memory |
| **What-If Simulator** | "If I attend 5 more classes?" → projected attendance & risk |
| **Risk Prediction** | ML-powered debarment risk scoring with factor analysis |
| **Smart Recommendations** | Personalized, actionable improvement suggestions |
| **NL Search** | "Students below 75%" → auto-parsed Prisma queries |
| **Trend Analysis** | Weekly trends, anomaly detection, day-of-week patterns |

### 📊 Attendance Management
- **QR Code Scanning** — Anti-proxy geolocation-validated attendance
- **Data Integrity** — Race-condition free Postgres `@@unique` constraint resolution
- **Real-time Dashboard** — WebSocket-powered live updates and OOM-safe backend aggregations
- **Leave Management** — Request, approve, and track leave applications
- **Export & Reports** — Scalable CSV/PDF attendance report generation

### 🔐 Security & Infrastructure
- **Dual JWT Authentication** — `HttpOnly` Secure Cookies for Web, JSON Token parsing for Mobile
- **Service Layer Architecture** — Strict separation of business logic and HTTP controllers
- **Zod Validation** — Schema-based input validation on all endpoints returning standard `422` errors
- **Global Error Handling** — Centralized `ApiError` management across the entire backend
- **Role-Based Access** — Strict Postgres Enums (Student, Faculty, Admin) with granular permissions

---

## 🏗️ Architecture

```
AttendEase/
├── AttendEase/              # Web App (Vite + React)
│   ├── src/
│   │   ├── components/      # UI and domain-specific components
│   │   ├── pages/           # Route-level page views
│   │   ├── services/        # Modular API client layer (authApi, studentApi, etc.)
│   │   └── hooks/           # Custom React hooks
│   └── ...
├── attendease-backend/      # API Server (Express + Node.js)
│   ├── src/
│   │   ├── controllers/     # Thin HTTP wrappers
│   │   ├── services/        # Core business logic & database interactions
│   │   ├── middleware/      # Auth, rate limit, Zod validation
│   │   ├── routes/          # Express route definitions
│   │   └── utils/           # Global Error Handlers, Pagination utilities
│   ├── prisma/              # Schema & Postgres migrations
│   └── docs/                # Engineering Logs and Runbooks
├── attendease-mobile/       # Mobile App (Expo + React Native)
│   ├── app/
│   │   ├── (tabs)/          # Tab screens (Home, Courses, AI Chat, etc.)
│   │   └── ...              # Auth screens, QR scanner
│   ├── services/            # Mobile API client managing JWT headers
│   └── contexts/            # Application state contexts
└── package.json             # Monorepo scripts
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **PostgreSQL** database (local or [Neon](https://neon.tech) / [Supabase](https://supabase.com))
- **npm** ≥ 9

### 1. Clone & Install

```bash
git clone https://github.com/your-username/AttendEase.git
cd AttendEase
npm run install:all
```

### 2. Configure Environment

```bash
# attendease-backend/.env
DATABASE_URL="postgresql://user:password@host:5432/attendease"
JWT_SECRET="your-super-secret-key"
ADMIN_INVITE_CODE="your-admin-invite-code"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

### 3. Setup Database

```bash
npm run db:migrate   # Apply latest unique constraints and Enum migrations
npm run db:seed      # Seed sample data (optional)
```

### 4. Run Development Servers

```bash
npm run dev:all      # Starts backend + frontend + mobile concurrently
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:5000/api |
| Health   | http://localhost:5000/health |
| Mobile   | Expo Go on your device |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Secure multi-platform login (`X-Client-Type`) |
| POST | `/api/auth/signup` | Register new user (Zod Validated) |
| GET | `/api/auth/me` | Fetch authenticated context |

### Student / Faculty / Admin
*Architected via Service Layer Pattern.*
Endpoints handle core business operations like QR Scanning, Paginated History, Class Scheduling, and OOM-Safe Aggregated Analytics.

See full detailed API documentation via Postman or Swagger when exported.

---

## 🌐 Deployment

### Backend → Platform of Choice (Render, Railway, AWS)
```bash
# Set environment variables on platform
DATABASE_URL, JWT_SECRET, ADMIN_INVITE_CODE, PORT, FRONTEND_URL
```

### Frontend → Vercel / Netlify
```bash
cd AttendEase
npm run build
# Deploy dist/ to Vercel
```

### Database → Neon / Supabase
- Create PostgreSQL instance
- Copy connection string to `DATABASE_URL`
- Run `npm run db:migrate`

### Mobile → Expo
```bash
cd attendease-mobile
npx expo start
# Scan QR with Expo Go app
```

---

## 🛡️ Security

- **Dual Authentication Vectors** — Platform-specific secure token delivery.
- **Strict Validation** — Unprocessable payloads are rejected with standard `422` schemas.
- **Race Condition Immunity** — Core mutations rely on Postgres Database atomic constraints.
- **Global Error Failsafes** — Application exceptions are trapped universally to prevent API leakage.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ❤️ for smarter attendance management**

</div>
