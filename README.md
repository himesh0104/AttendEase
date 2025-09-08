# AttendEase - Attendance Management System

A modern, efficient attendance management system built with React, Node.js, and PostgreSQL.

## 🚀 Features

- **Role-based Authentication**
  - Student Portal
  - Faculty Portal
  - Admin Dashboard

- **QR Code Based Attendance**
  - Real-time attendance tracking
  - Session management
  - Attendance history

- **Smart Analytics**
  - Attendance reports
  - Student performance tracking
  - Faculty insights

## 🛠️ Tech Stack

- **Frontend**
  - React.js
  - Tailwind CSS
  - Shadcn UI
  - React Router
  - Axios

- **Backend**
  - Node.js
  - Express.js
  - PostgreSQL
  - Prisma ORM
  - JWT Authentication

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/attendease.git
cd attendease
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd attendease-backend
npm install
```

4. Set up environment variables:
```bash
# Frontend (.env)
VITE_API_URL=http://localhost:5000

# Backend (.env)
DATABASE_URL="postgresql://username:password@localhost:5432/attendease"
JWT_SECRET="your-secret-key"
PORT=5002
```

5. Start the development servers:
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd attendease-backend
npm run dev
```

## 📁 Project Structure

```
attendease/
├── src/
│   ├── assets/          # Static assets
│   ├── components/      # Reusable components
│   ├── config/          # Configuration files
│   ├── contexts/        # React contexts
│   ├── hooks/           # Custom hooks
│   ├── layouts/         # Layout components
│   ├── lib/            # Utility functions
│   ├── pages/          # Page components
│   ├── services/       # API services
│   └── styles/         # Global styles
├── attendease-backend/
│   ├── prisma/         # Database schema
│   ├── routes/         # API routes
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── services/       # Business logic
│   └── utils/          # Utility functions
└── public/            # Public assets
```

## 🔒 Environment Variables

### Frontend
- `VITE_API_URL`: Backend API URL

### Backend
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT
- `PORT`: Server port number

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact

Your Name - himeshkolcharlwar10@gmail.com
Project Link: 
