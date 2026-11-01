# CareBase — Project README

## Patient Record and Healthcare Management System

A complete full-stack MERN application built for a Back End Engineering course.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Redis (optional — caching is gracefully disabled if unavailable)

---

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env and fill in your MONGO_URI and JWT_SECRET
npm install
npm run dev        # starts on port 5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev        # starts on port 3000
```

### 3. Run with Docker Compose

```bash
# From project root
cp backend/.env.example backend/.env
# Fill in MONGO_URI and JWT_SECRET in backend/.env
docker-compose up --build
```

---

## Project Structure

```
CareBase/
├── backend/
│   ├── config/         db.js, logger.js, redis.js
│   ├── controllers/    authController, patientController, doctorController,
│   │                   appointmentController, recordController, dashboardController
│   ├── middleware/     authMiddleware, errorMiddleware, uploadMiddleware
│   ├── models/         User, Patient, Doctor, Appointment, MedicalRecord
│   ├── routes/         authRoutes, patientRoutes, doctorRoutes,
│   │                   appointmentRoutes, recordRoutes, dashboardRoutes
│   ├── utils/          patientUtils.js, nodeDemo.js
│   ├── uploads/        (Multer file uploads)
│   ├── logs/           (Winston log files)
│   ├── server.js       Main Express entry point
│   ├── .env            Environment variables
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/ ProtectedRoute, Sidebar, Topbar, Spinner,
│   │   │               ErrorAlert, Pagination
│   │   ├── context/    AuthContext.jsx
│   │   ├── hooks/      useFetch.js
│   │   ├── pages/      Login, Register, Dashboard, Patients,
│   │   │               PatientForm, PatientDetail, Doctors,
│   │   │               Appointments, Records
│   │   ├── services/   api.js (Axios)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── Dockerfile
├── .github/
│   └── workflows/ci.yml
├── docker-compose.yml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register user |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | JWT | Get current user |
| GET | /api/patients | JWT | List patients (search, filter, paginate) |
| POST | /api/patients | JWT | Add patient |
| GET | /api/patients/:id | JWT | Patient detail |
| PUT | /api/patients/:id | JWT | Update patient |
| DELETE | /api/patients/:id | Admin | Delete patient |
| GET | /api/doctors | JWT | List doctors |
| POST | /api/doctors | Admin | Add doctor |
| PUT | /api/doctors/:id | Admin | Update doctor |
| DELETE | /api/doctors/:id | Admin | Delete doctor |
| GET | /api/appointments | JWT | List appointments (filter, paginate) |
| POST | /api/appointments | JWT | Book appointment |
| PUT | /api/appointments/:id | JWT | Update appointment |
| DELETE | /api/appointments/:id | JWT | Cancel appointment |
| GET | /api/records | JWT | List records |
| POST | /api/records | JWT | Add record (with file upload) |
| GET | /api/records/download/:filename | JWT | Download report file |
| DELETE | /api/records/:id | JWT | Delete record |
| GET | /api/dashboard | JWT | Dashboard statistics |

---

## Roles
- **Admin**: Full access — can manage doctors, delete patients, access all features
- **Doctor**: Can view/add patients, book appointments, add medical records

---

## Demonstrated Concepts

### Node.js Core (Chapter 2)
Run `node utils/nodeDemo.js` to see: EventEmitter, Streams, Buffers, fs module, path module, global objects

### Redis Caching
Dashboard stats are cached for 60 seconds. The UI shows "⚡ Data served from Redis cache" when active.

### Logging
- Morgan HTTP logs → Winston → `logs/combined.log`  
- Errors → `logs/error.log`
- Structured JSON format in production

### Aggregation Pipeline (Dashboard)
MongoDB `$group` stages compute totals, admitted counts, and gender distributions.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret key for JWT signing |
| PORT | Backend port (default: 5000) |
| NODE_ENV | `development` or `production` |
| CLIENT_URL | React app URL for CORS |
| REDIS_HOST | Redis host (optional) |
| REDIS_PORT | Redis port (default: 6379) |
