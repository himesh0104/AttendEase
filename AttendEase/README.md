# AttendEase - Attendance Management System

A modern attendance management system with web, backend, and mobile apps.

## 🚀 Features

- **Role-based Authentication**
  - Student Portal
  - Faculty Portal
  - Admin Dashboard

- **QR Code Based Attendance**
  - Real-time atte]ndance tracking
  - Session management
  - Attendance history

- **Smart Analytics**
  - Attendance reports
  - Student performance tracking
  - Faculty insights

## 🛠️ Tech Stack

- **Frontend (web)**
  - React.js, Vite, Tailwind CSS, Shadcn UI, React Router, Axios

- **Backend**
  - Node.js, Express.js, PostgreSQL, Prisma ORM, JWT

- **Mobile**
  - React Native (Expo), Expo Router

## 📦 Getting Started

1) Clone the repository
```bash
git clone https://github.com/yourusername/attendease.git
cd ATTENDEASE
```

2) Frontend (web) setup — folder: `AttendEase`
```bash
cd AttendEase
npm install

# create .env (in AttendEase/)
echo VITE_API_URL=http://localhost:5000/api > .env

# run dev server (default: http://localhost:5173)
npm run dev
```

3) Backend setup — folder: `attendease-backend`
```bash
cd ../attendease-backend
npm install

# create .env (in attendease-backend/)
# adjust DATABASE_URL for your local Postgres
echo DATABASE_URL="postgresql://username:password@localhost:5432/attendease" > .env
echo JWT_SECRET="your-secret-key" >> .env
echo PORT=5000 >> .env

# run dev API (default: http://localhost:5000)
npm run dev
```

4) Mobile app (optional) — folder: `attendease-mobile`
```bash
cd ../attendease-mobile
npm install

# Update the API base URL in services/api.ts to your machine's IP if testing on device:
# const API_BASE_URL = 'http://<YOUR_LOCAL_IP>:5000/api'

# start Expo
npm run start
```

## 📁 Monorepo Structure (key folders)

```
ATTENDEASE/
├── AttendEase/                 # Web frontend (Vite + React)
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── public/
├── attendease-backend/         # Node/Express API
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── lib/
│   └── server.js
└── attendease-mobile/          # React Native (Expo) app
    ├── app/
    ├── components/
    └── services/
```

## 🔒 Environment Variables

- **Frontend (AttendEase/.env)**
  - `VITE_API_URL` (e.g. `http://localhost:5000/api`)

- **Backend (attendease-backend/.env)**
  - `DATABASE_URL` (PostgreSQL connection string)
  - `JWT_SECRET` (JWT signing secret)
  - `PORT` (default `5000`)

- **Mobile**
  - API base URL is configured in `attendease-mobile/services/api.ts` via `API_BASE_URL`.

## 🧪 Health Check

- Backend health: `GET http://localhost:5000/health` should return `{ status: 'ok' }`.

## 📝 License

This project is licensed under the MIT License - see the `LICENSE` file for details.

## 👥 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m "Add some AmazingFeature"`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact

Himesh Kolcharlwar - himeshkolcharlwar10@gmail.com
Project Link: 
