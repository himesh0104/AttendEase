<div align="center">

# 🎓 AttendEase

### AI-Powered Attendance Management Platform

*A premium SaaS platform for intelligent attendance tracking, risk prediction, and academic success.*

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
- **Real-time Dashboard** — WebSocket-powered live updates
- **Attendance Heatmap** — GitHub-style visualization of attendance patterns
- **Leave Management** — Request, approve, and track leave applications
- **Export & Reports** — AI-generated CSV/PDF attendance reports

### 🔐 Security & Infrastructure
- **JWT Authentication** with refresh token rotation
- **Tiered Rate Limiting** — API (100/min), Auth (10/min), AI (30/min)
- **Zod Validation** — Schema-based input validation on all endpoints
- **WebSocket (Socket.IO)** — Real-time attendance and risk alerts
- **Role-Based Access** — Student, Faculty, Admin with granular permissions

---

## 🏗️ Architecture

```
AttendEase/
├── AttendEase/              # Web App (Vite + React + Tailwind)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # Reusable UI components
│   │   │   └── domain/      # AttendanceHeatmap, RiskGauge, WhatIfSimulator
│   │   ├── pages/           # Route-level page components
│   │   ├── services/        # API client & service layer
│   │   └── hooks/           # Custom React hooks
│   └── ...
├── attendease-backend/      # API Server (Express + Prisma)
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # Auth, rate limit, validation
│   │   ├── routes/           # Express route definitions
│   │   ├── services/         # AI engines, event bus, scheduler
│   │   └── lib/              # Prisma client
│   ├── prisma/               # Schema & migrations
│   └── tests/                # Jest test suites
├── attendease-mobile/       # Mobile App (Expo + React Native)
│   ├── app/
│   │   ├── (tabs)/           # Tab screens (Home, Courses, AI Chat, etc.)
│   │   └── ...               # Auth screens, QR scanner
│   ├── services/             # Mobile API client
│   └── contexts/             # Auth, Student, Faculty contexts
└── package.json              # Monorepo scripts
```

---

## 🤖 AI System

```
┌──────────────┐     ┌──────────────────┐     ┌────────────────┐
│   Frontend   │────▶│  AI Orchestrator  │────▶│ Prediction     │
│   Chat/API   │     │  (Central Router) │     │ Engine         │
└──────────────┘     └────────┬─────────┘     └────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
   ┌────────────────┐ ┌──────────────┐ ┌────────────────┐
   │ Conversation   │ │  Simulator   │ │ Insight Engine │
   │ Memory         │ │  Engine      │ │                │
   └────────────────┘ └──────────────┘ └────────────────┘
            │                 │                 │
            ▼                 ▼                 ▼
   ┌────────────────┐ ┌──────────────┐ ┌────────────────┐
   │  NL Query      │ │ Recommend.   │ │  Event Bus     │
   │  Parser        │ │ Engine       │ │  + WebSocket   │
   └────────────────┘ └──────────────┘ └────────────────┘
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
npm run db:migrate   # Apply migrations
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

## 🧪 Testing

```bash
# Backend unit tests
cd attendease-backend
npm test

# Run specific test suite
npx jest tests/ai.test.js --verbose
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/signup` | Register new user |
| GET | `/api/auth/me` | Get current user |

### AI (Authenticated)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/chat` | AI chat with memory |
| GET | `/api/ai/copilot` | Attendance copilot analysis |
| POST | `/api/ai/simulate` | What-if scenario |
| POST | `/api/ai/simulate/batch` | Batch scenarios |
| POST | `/api/ai/classes-needed` | Classes to reach target |
| GET | `/api/ai/insights` | AI-powered insights |
| GET | `/api/ai/predictions` | Risk predictions |
| GET | `/api/ai/recommendations` | Actionable suggestions |
| POST | `/api/ai/search` | Natural language search |
| POST | `/api/ai/report` | Generate AI report |
| GET | `/api/ai/memory` | Chat memory stats |
| DELETE | `/api/ai/memory` | Clear chat memory |

### Student / Faculty / Admin
See full endpoint docs at `/health/detailed`.

---

## 🌐 Deployment

### Backend → Railway / Render
```bash
# Set environment variables on platform
DATABASE_URL, JWT_SECRET, ADMIN_INVITE_CODE, PORT, FRONTEND_URL
```

### Frontend → Vercel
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

- **Rate Limiting** — Prevents API abuse with tiered limits
- **JWT + Refresh Tokens** — Secure session management
- **Zod Validation** — Schema-validated inputs on all endpoints
- **CORS** — Whitelisted origins only
- **Anti-Proxy QR** — Geolocation validation for attendance

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ❤️ for smarter attendance management**

</div>
