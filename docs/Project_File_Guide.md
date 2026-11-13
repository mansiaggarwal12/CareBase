# CareBase – Project File Guide and Architecture Map

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Project:** CareBase – Patient Record and Healthcare Management System  
**Repository Structure:** Monorepo with separated `backend/` and `frontend/` directories

---

## 1. High-Level Dependency Map

```mermaid
graph TD
    subgraph Frontend Client [React 18 + Vite]
        App[App.jsx] --> AuthCtx[context/AuthContext.jsx]
        App --> ProtRoute[components/ProtectedRoute.jsx]
        App --> Sidebar[components/Sidebar.jsx]
        App --> Pages[Pages: Dashboard, Patients, Doctors, Appointments, Records]
        Pages --> APIClient[services/api.js]
        APIClient -->|HTTP / Axios with Bearer JWT| ExpressServer[backend/server.js]
    end

    subgraph Backend Server [Node.js + Express]
        ExpressServer --> MorganWinston[config/logger.js & Morgan]
        ExpressServer --> CorsJSON[CORS & Express Body Parser]
        ExpressServer --> Routes[routes/*.js]
        
        Routes --> AuthMid[middleware/authMiddleware.js]
        Routes --> UpMid[middleware/uploadMiddleware.js]
        Routes --> Controllers[controllers/*.js]
        
        Controllers --> RedisCache[config/redis.js]
        Controllers --> Models[models/*.js]
        
        Models --> MongoDB[(MongoDB Atlas)]
        RedisCache -.-> RedisServer[(Redis Cache)]
        
        ExpressServer --> ErrMid[middleware/errorMiddleware.js]
    end
```

---

## 2. Backend Files Detailed Reference

| File Path | Primary Responsibility | Key Exports & Functions | Key Dependencies | Related Routes / UI | Syllabus Reference |
|---|---|---|---|---|---|
| `backend/server.js` | Main server entry point; mounts global middleware, routes, static upload files, and central error handler. | Express App instance, starts `app.listen()` on port 5000 | `express`, `cors`, `morgan`, `dotenv`, `./config/db`, `./config/logger` | All API routes (`/api/*`) | Ch. 4 (Express Setup, Middleware) |
| `backend/config/db.js` | Manages connection to MongoDB Atlas cluster with connection error handling. | `connectDB()` | `mongoose` | Invoked on server startup | Ch. 5 (MongoDB Atlas Setup) |
| `backend/config/logger.js` | Configures Winston logger with JSON formatting, console output, and file transports. | `logger` (Winston instance) | `winston`, `path`, `fs` | Used across all controllers and `errorMiddleware.js` | Ch. 8 (Enterprise Logging) |
| `backend/config/redis.js` | Provides caching abstraction for Redis with silent failure fallback if Redis is down. | `getCache(key)`, `setCache(key, data, ttl)`, `deleteCache(key)` | `ioredis` | Used in `dashboardController.js` and `patientController.js` | Ch. 8 (Redis Caching, Cache-Aside) |
| `backend/models/User.js` | Mongoose schema for system accounts; manages bcrypt password hashing and roles (`admin`, `doctor`, `patient`). | `User` Mongoose model; virtual `displayLabel`; method `comparePassword()` | `mongoose`, `bcryptjs` | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` | Ch. 4 (Auth & bcrypt), Ch. 5 (Schemas, Virtuals, Pre-hooks) |
| `backend/models/Patient.js` | Mongoose schema for patient demographics, admission status, medical history, and linked user account. | `Patient` Mongoose model; virtual `ageCategory`; post `findOneAndDelete` hook; sparse index on `user` | `mongoose` | `/api/patients/*`, UI `Patients.jsx`, `PatientDetail.jsx` | Ch. 5 (Schemas, Indexes, Virtuals, Hooks) |
| `backend/models/Doctor.js` | Mongoose schema for healthcare practitioners, specializations, and contact details. | `Doctor` Mongoose model; compound index `{ name: 1, specialization: 1 }`; virtual `experienceLabel` | `mongoose` | `/api/doctors/*`, UI `Doctors.jsx` | Ch. 5 (Compound Index, Schemas) |
| `backend/models/Appointment.js` | Mongoose schema linking patients and doctors with scheduled dates and statuses. | `Appointment` Mongoose model; index on `status` | `mongoose` | `/api/appointments/*`, UI `Appointments.jsx` | Ch. 5 (Document Referencing, Indexing) |
| `backend/models/MedicalRecord.js` | Mongoose schema storing clinical diagnoses, prescription text, and uploaded report file paths. | `MedicalRecord` Mongoose model | `mongoose` | `/api/records/*`, UI `Records.jsx` | Ch. 4 (Multer Uploads), Ch. 5 (Schemas) |
| `backend/middleware/authMiddleware.js` | Validates incoming JWT Bearer tokens and performs role-based authorization checks. | `protect(req, res, next)`, `authorize(...roles)` | `jsonwebtoken`, `../models/User` | Guards all private routes across all modules | Ch. 4 (JWT Authentication, RBAC) |
| `backend/middleware/uploadMiddleware.js` | Multer storage engine handling file destination, filename generation, and MIME type filtering. | Multer upload instance (`upload.single('reportFile')`) | `multer`, `path`, `fs` | `/api/records` POST/PUT | Ch. 4 (Multer File Uploads) |
| `backend/middleware/errorMiddleware.js` | Centralized Express error handler converting Mongoose/JWT errors into clean HTTP responses. | `errorHandler(err, req, res, next)` | `../config/logger` | Mounts at end of `server.js` | Ch. 4 (Error Handling Middleware) |
| `backend/controllers/authController.js` | Handles user registration, bcrypt validation, JWT generation, and profile fetching. | `register`, `login`, `getMe` | `jsonwebtoken`, `express-validator`, `../models/User` | `/api/auth/register`, `/login`, `/me` | Ch. 4 (Auth Controller, JWT) |
| `backend/controllers/patientController.js` | Handles patient CRUD, regex name searching, admission filtering, and pagination. | `getPatients`, `getPatientById`, `createPatient`, `updatePatient`, `deletePatient` | `../models/Patient`, `../config/redis` | `/api/patients/*` | Ch. 4 (CRUD), Ch. 5 (Mongoose CRUD, Pagination) |
| `backend/controllers/doctorController.js` | Handles doctor CRUD operations with admin role validation. | `getDoctors`, `getDoctorById`, `createDoctor`, `updateDoctor`, `deleteDoctor` | `../models/Doctor` | `/api/doctors/*` | Ch. 4 (Role-Based CRUD) |
| `backend/controllers/appointmentController.js` | Handles appointment scheduling, status tracking, and population of patient/doctor references. | `getAppointments`, `getAppointmentById`, `createAppointment`, `updateAppointment`, `deleteAppointment` | `../models/Appointment` | `/api/appointments/*` | Ch. 5 (Populate, Filtering) |
| `backend/controllers/recordController.js` | Handles clinical records CRUD, Multer file path persistence, and binary file streaming download. | `getRecords`, `getRecordById`, `createRecord`, `updateRecord`, `deleteRecord`, `downloadFile` | `../models/MedicalRecord`, `path` | `/api/records/*`, `/api/records/download/:filename` | Ch. 4 (File Upload & Download), Ch. 5 (Populate) |
| `backend/controllers/dashboardController.js` | Aggregates clinic metrics via MongoDB pipelines and implements Redis cache-aside caching. | `getDashboardStats` | `../models/Patient`, `../models/Doctor`, `../models/Appointment`, `../config/redis` | `/api/dashboard`, UI `Dashboard.jsx` | Ch. 5 (Aggregation Pipelines), Ch. 8 (Redis Caching) |
| `backend/utils/nodeDemo.js` | Standalone executable demonstrating core Node.js EventEmitter, Streams, Buffers, FS, and Path. | `HospitalEventEmitter`, `hospitalEvents` | `events`, `fs`, `path`, `stream` | Standalone syllabus demonstration script | Ch. 2 (Node.js Core Concepts) |
| `backend/utils/patientUtils.js` | CommonJS module demonstrating function exports, age categorization, and string formatting. | `getPatientCategory(age)`, `formatPatientSummary(patient)` | Native JS | Node module demonstration | Ch. 1 & 2 (CommonJS Modules) |

---

## 3. Frontend Files Detailed Reference

| File Path | Primary Responsibility | Key Components & Exports | Key Dependencies | Related Routes / Backend Endpoints | Syllabus Reference |
|---|---|---|---|---|---|
| `frontend/src/App.jsx` | Main client router configuring public, protected, and nested application routes. | `App`, `AppRoutes`, `AppLayout` | `react-router-dom`, `./context/AuthContext` | Root routing container (`/`, `/dashboard`, `/patients`, etc.) | Ch. 6 (React Router, Nested Routes) |
| `frontend/src/context/AuthContext.jsx` | Global state provider managing authentication token, user identity, and login/logout state machine. | `AuthProvider`, `useAuth()`, `authReducer` | `react`, `../services/api` | Injected across all pages; persists to `localStorage` | Ch. 6 (useContext, useReducer, Custom Hook) |
| `frontend/src/services/api.js` | Central Axios instance configured with JWT request interceptor and 401 response handler. | `api` (Axios instance) | `axios` | All backend `/api/*` endpoints | Ch. 3 (Axios Client), Ch. 7 (JWT Storage & CORS) |
| `frontend/src/hooks/useFetch.js` | Custom React hook encapsulating asynchronous GET requests, loading state, and error handling. | `useFetch(url, options)` | `react`, `../services/api` | Demonstrates custom React hook architecture | Ch. 6 (Custom Hooks) |
| `frontend/src/components/ProtectedRoute.jsx` | Route guard component preventing unauthenticated or unauthorized users from accessing sensitive views. | `ProtectedRoute` | `react-router-dom`, `../context/AuthContext` | Wraps all authenticated pages | Ch. 6 (Conditional Rendering, Route Guards) |
| `frontend/src/components/Sidebar.jsx` | Navigation sidebar displaying active links, branding, user badge, and logout trigger. | `Sidebar` | `react-router-dom`, `../context/AuthContext` | Global navigation layout | Ch. 6 (Props, Role-Based UI) |
| `frontend/src/components/Topbar.jsx` | Page header displaying title, subtitle, and action buttons. | `Topbar` | `react` | Used in all page layouts | Ch. 6 (Reusable Components) |
| `frontend/src/components/Pagination.jsx` | Reusable pagination control rendering Prev/Next buttons and page numbers. | `Pagination` | `react` | Used in `Patients.jsx` and `Appointments.jsx` | Ch. 6 (Component Props, Lists) |
| `frontend/src/components/Spinner.jsx` | Bootstrap animated loading spinner indicator. | `Spinner` | `react` | Used during asynchronous data loading | Ch. 6 (Reusable UI, Conditional Rendering) |
| `frontend/src/components/ErrorAlert.jsx` | Reusable alert banner rendering error messages. | `ErrorAlert` | `react` | Used across all form submissions and data tables | Ch. 6 (Conditional Rendering) |
| `frontend/src/pages/Dashboard.jsx` | Analytics view displaying metric cards, admission statistics, and gender distribution for Doctors and Admins. | `Dashboard` | `react`, `../services/api` | `/dashboard`, calls `GET /api/dashboard` | Ch. 6 (useState, useEffect), Ch. 7 (Integration) |
| `frontend/src/pages/PatientDashboard.jsx` | Dedicated patient self-service portal displaying personal profile, appointments, prescriptions, and reports. | `PatientDashboard` | `react`, `../services/api`, `../context/AuthContext` | `/patient-dashboard`, calls `GET /api/patients`, `GET /api/appointments`, `GET /api/records` | Ch. 6 (Role-Specific Portal, Privacy), Ch. 7 (Scoping) |
| `frontend/src/pages/Patients.jsx` | Patient roster with live name search, admission status filtering, and pagination. | `Patients` | `react`, `react-router-dom`, `../services/api` | `/patients`, calls `GET /api/patients` and `DELETE /api/patients/:id` | Ch. 6 (Controlled Forms, Lists), Ch. 7 (CRUD) |
| `frontend/src/pages/PatientDetail.jsx` | Comprehensive single patient view showing demographics, assigned doctor, and medical records. | `PatientDetail` | `react`, `react-router-dom`, `../services/api` | `/patients/:id`, calls `GET /api/patients/:id` and `GET /api/records?patientId=` | Ch. 1 (Promise.all), Ch. 6 (useParams) |
| `frontend/src/pages/PatientForm.jsx` | Dual-mode form handling new patient registration and existing patient editing. | `PatientForm` | `react`, `react-router-dom`, `../services/api` | `/patients/new`, `/patients/:id/edit` | Ch. 6 (Controlled Components, Form Validation) |
| `frontend/src/pages/Doctors.jsx` | Doctor directory and administrative management view with inline add/edit modal form. | `Doctors` | `react`, `../services/api`, `../context/AuthContext` | `/doctors`, calls `GET /api/doctors` and Admin CRUD | Ch. 6 (Role-Based Access, CRUD) |
| `frontend/src/pages/Appointments.jsx` | Appointment booking interface and status management table with status filtering. | `Appointments` | `react`, `../services/api` | `/appointments`, calls `GET/POST/PUT /api/appointments` | Ch. 6 (Lists, Form Inputs), Ch. 7 (CRUD) |
| `frontend/src/pages/Records.jsx` | Clinical record viewer and file uploader with real-time XMLHttpRequest progress bar. | `Records` | `react`, `../services/api` | `/records`, calls `GET/POST /api/records` | Ch. 1 & 7 (XHR File Upload Progress, Multer) |
| `frontend/src/pages/Login.jsx` | Authentication page with email/password validation and redirect upon success. | `Login` | `react`, `react-router-dom`, `../context/AuthContext` | `/login`, calls `POST /api/auth/login` | Ch. 6 (Controlled Forms, State) |
| `frontend/src/pages/Register.jsx` | Account creation page supporting Doctor, Admin, and Patient role registration with automatic role-based redirect. | `Register` | `react`, `react-router-dom`, `../context/AuthContext` | `/register`, calls `POST /api/auth/register` | Ch. 6 (Form Handling, Validation) |
| `frontend/src/index.css` | Global custom CSS styles, sidebar styling, status badges, and elevation shadows. | Global stylesheet | Native CSS | Imported into `main.jsx` | Ch. 1 & 3 (Custom CSS, Design System) |

---

## 4. DevOps & Configuration Files Reference

| File Path | Primary Responsibility | Key Configuration Elements | Syllabus Reference |
|---|---|---|---|
| `docker-compose.yml` | Multi-container orchestration specification uniting backend, frontend, and Redis services. | Services: `backend`, `frontend`, `redis`; port forwardings: `5000:5000`, `80:80`, `6379:6379`; shared volumes. | Ch. 8 (Docker Compose Orchestration) |
| `backend/Dockerfile` | Production container specification for Node.js Express API. | Base `node:20-alpine`, dependency caching layer, production dependencies, port `5000`. | Ch. 8 (Containerization, Dockerfile) |
| `frontend/Dockerfile` | Multi-stage build container specification for React Vite application. | Stage 1: Build static bundle with `node:20-alpine`; Stage 2: Serve via `nginx:alpine` on port `80`. | Ch. 8 (Multi-stage Docker Builds) |
| `.github/workflows/ci.yml` | Automated Continuous Integration pipeline running on git push and pull requests. | Jobs: `backend` (lint check), `frontend` (production Vite build), `docker` (container build validation). | Ch. 8 (Continuous Integration, GitHub Actions) |
| `backend/package.json` | Backend project metadata, dependencies manifest, and runtime execution scripts. | Dependencies: Express 5, Mongoose 9, bcryptjs, jsonwebtoken, multer, winston, morgan, ioredis. | Ch. 1 & 2 (NPM Ecosystem) |
| `frontend/package.json` | Frontend dependencies manifest and build scripts. | Dependencies: React 18, React Router 7, Axios, Bootstrap 5; Dev: Vite 8. | Ch. 1 & 6 (Frontend Tooling) |
| `frontend/vite.config.js` | Vite bundler configuration including React plugin and backend reverse proxy. | Proxy `/api` -> `http://localhost:5000`, port 3000 development server. | Ch. 7 (Development Proxy, Tooling) |
