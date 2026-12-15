# Jeevaya Care — Elder Health & Home Care Prototype

Full-stack prototype featuring JWT authentication, a vitals monitoring dashboard with abnormal threshold alerts and charts, simulated wearable sync, emergency SOS alerts, and home nurse booking.

## Live Deployment
- **Frontend (App):** https://medi-dashboard-lyart.vercel.app/

## Project Structure

```
Jeevaya_Care_Take_Home/
├── backend/                  # Express + Mongoose API
│   ├── constants/
│   ├── controllers/          # user, vital, sosAlert, nurseBooking
│   ├── db/database.js        # MongoDB Atlas connection + DNS SRV fallback
│   ├── middleware/           # JWT auth middleware (Bearer & HTTP-only cookie)
│   ├── models/               # User, Vital, SosAlert, NurseBooking
│   ├── routes/               # /api/v1/{user,vital,sos,nurse-booking}
│   ├── seed/seed.js          # Seeds test elder accounts & vitals
│   ├── utils/                # ApiError, ApiResponse, asyncHandler
│   ├── .env.example
│   └── server.js
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── api/client.js     # Central fetch client using VITE_API_BASE_URL
│   │   ├── components/       # HeartbeatTransition, VitalsSection, SosSection, NurseBookingSection
│   │   ├── config/env.js
│   │   ├── context/AuthContext.jsx
│   │   └── pages/            # AuthPage (/login, /register), DashboardPage (/dashboard, /home)
│   ├── .env.example
│   └── vite.config.js
├── screenshots/              # Frontend preview screenshots
└── vitals_seed.json
```

## Local Setup & Run

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, PORT=5000, and CORS_ORIGIN=http://localhost:5173
npm install
npm run seed   # Optional: seeds 3 demo elder accounts and historical vitals
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/api/v1 (or your deployed backend URL)
npm install
npm run dev
```

### Demo Accounts (created by `npm run seed`)
- `eleanor@jeevayacare.com` / `ElderCare@123`
- `rajesh@jeevayacare.com` / `ElderCare@123`
- `margaret@jeevayacare.com` / `ElderCare@123`

## API Endpoints (`/api/v1`)

| Group | Method & Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| User | `POST /user/register` | Public | Register elder account (`bcrypt` hashed password) |
| User | `POST /user/login` | Public | Login & issue JWT (HTTP-only cookie + token) |
| User | `POST /user/logout` | Protected | Clear auth cookie |
| User | `GET /user/me` | Protected | Get authenticated user profile |
| Vitals | `GET /vital` | Protected | List authenticated user's vitals |
| Vitals | `GET /vital/latest` | Protected | Get latest vital reading |
| Vitals | `POST /vital/simulate-sync` | Protected | Post a new simulated wearable vital reading |
| SOS | `GET /sos` | Protected | List user SOS alerts |
| SOS | `POST /sos` | Protected | Trigger SOS alert with latest vital snapshot |
| SOS | `PATCH /sos/:alertId` | Protected | Update SOS alert status (`RESOLVED`, `CANCELLED`, etc.) |
| Nurse | `GET /nurse-booking` | Protected | List user nurse bookings |
| Nurse | `POST /nurse-booking` | Protected | Schedule a home nurse visit |
| Nurse | `PATCH /nurse-booking/:bookingId` | Protected | Update booking status |

## Architectural Notes
- **Cross-server deployability**: `frontend/src/config/env.js` reads `VITE_API_BASE_URL` so the frontend can point to any deployed backend URL without code changes. `authMiddleware` accepts both HTTP-only cookies and `Authorization: Bearer` headers.
- **Elderly accessibility**: High-contrast surfaces, `17px` base typography, 46px+ button targets, explicit red/amber abnormal alerts (`heartRateBpm > 100` or `spo2Percent < 94`), and an ECG heartbeat login transition.

## Screenshots

### Login & Registration
![Login](./screenshots/login.png)

### Vitals Monitor Dashboard
![Vitals Dashboard](./screenshots/dashboard.png)

### Emergency SOS & Nurse Booking
![Nurse Booking & SOS](./screenshots/nurse-booking.png)
