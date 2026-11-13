# CareBase – Beginner-Friendly Technical Guide

**CareBase: Patient Record and Healthcare Management System**  
**Course:** Back End Engineering-II (CS302 / BE-II)  
**Target Audience:** 3rd Year Computer Science & Engineering Students & Evaluators

---

# SECTION A: Project Overview

### What CareBase Does
CareBase is a full-stack healthcare web application designed to streamline clinic workflows. Instead of maintaining handwritten logbooks or disconnected desktop files, hospital staff use CareBase to:
1. **Enroll and maintain patient profiles:** Personal demographics, age, contact info, blood group, admission status, and medical histories.
2. **Assign and manage doctors:** Maintain a directory of physicians, medical specializations, and contact details.
3. **Schedule and track clinical appointments:** Book consultations between registered patients and available doctors with live statuses (`pending`, `confirmed`, `completed`, `cancelled`).
4. **Attach and download diagnostic records:** Upload clinical consultation notes and diagnostic PDF/image reports with real-time file upload progress bars.
5. **View real-time clinical statistics:** Display live KPI metric cards (total patients, admitted counts, doctor counts, appointment distribution) powered by MongoDB Aggregation Pipelines and cached with Redis.

### Why CareBase Exists
Healthcare settings frequently suffer from:
- **Illegible or lost paper records:** Physical case sheets deteriorate and cannot be searched quickly.
- **Data fragmentation:** Patient histories reside in one file, doctor rosters in another, and diagnostic reports in a third.
- **Inefficient consultations:** Doctors lack instantaneous access to historical diagnoses and past prescriptions.

CareBase resolves these issues by consolidating patient data into a single, cloud-hosted MongoDB database accessed through a modern React web interface.

### Who Uses CareBase
The application enforces three distinct user personas via Role-Based Access Control (RBAC):
- **Doctor / Clinical Staff:** Can view hospital-wide patient rosters, inspect diagnostic records, schedule and update appointment statuses, write clinical diagnoses, and upload medical test reports.
- **System Administrator:** Possesses all doctor capabilities plus exclusive privileges to create, update, and delete doctor profiles, delete patient profiles, and manage clinical resources.
- **Patient:** Can self-register an account, log in, and securely access their own personal health summary via `/patient-dashboard`. Patients can view their own profile, consultation history, assigned doctor, appointments, and diagnostic reports, while being strictly isolated from other patients' records.

### What Happens When a User Opens the Application
1. The user navigates to `http://localhost:3000` in their web browser.
2. The browser downloads the bundled React Single Page Application (SPA).
3. The root component (`App.jsx`) initializes `AuthContext`.
4. `AuthContext` inspects browser `localStorage` for an existing token (`carebase_token`) and user object (`carebase_user`).
   - If a valid token exists, the user is navigated based on their role:
     - Patients are routed to `/patient-dashboard`.
     - Doctors and Administrators are routed to `/dashboard`.
   - If no token is found, the user is redirected to the `/login` view.
5. On `/dashboard` (Doctors/Admins), React sends an authenticated HTTP request (`GET /api/dashboard`) with the JWT in the `Authorization` header to the Express backend.
6. On `/patient-dashboard` (Patients), React sends parallel requests (`GET /api/patients`, `GET /api/appointments?limit=5`, `GET /api/records`), where the backend scopes every response to the caller's linked patient record.
7. Express verifies the token, queries MongoDB Atlas (or checks Redis for dashboard stats), and responds with JSON. React receives the data and updates component state.

```mermaid
sequenceDiagram
    autonumber
    actor User as Doctor / Admin
    participant Browser as React Frontend (Port 3000)
    participant Server as Express Backend (Port 5000)
    participant Redis as Redis Cache (Port 6379)
    participant DB as MongoDB Atlas (Cloud)

    User->>Browser: Enters credentials & clicks Login
    Browser->>Server: POST /api/auth/login {email, password}
    Server->>DB: Query User document by email
    DB-->>Server: Returns user with bcrypt password hash
    Server->>Server: bcrypt.compare(password, hash)
    Server-->>Browser: 200 OK + JWT Token & User Info
    Browser->>Browser: Store token in localStorage
    Browser->>User: Redirects to /dashboard

    Browser->>Server: GET /api/dashboard (Header: Bearer JWT)
    Server->>Server: Verify JWT signature & expiration
    Server->>Redis: Check cache for 'dashboard_stats'
    alt Cache Hit
        Redis-->>Server: Returns cached JSON metrics
    else Cache Miss
        Server->>DB: Execute Aggregation Pipelines ($group, $sum)
        DB-->>Server: Returns calculated metric values
        Server->>Redis: Save metrics with 60s TTL
    end
    Server-->>Browser: 200 OK with dashboard statistics JSON
    Browser->>User: Displays interactive metric cards
```

---

# SECTION B: Project Folder Structure & File Responsibilities

CareBase is structured as a clean, two-tier repository:

```
CareBase/
├── backend/                  # Node.js + Express API server
│   ├── config/               # Database, Redis, and logger configurations
│   ├── controllers/          # Business logic handlers for routes
│   ├── middleware/           # Auth, file upload, and error middlewares
│   ├── models/               # Mongoose database schemas
│   ├── routes/               # Express routing definitions
│   ├── utils/                # Helper utilities and syllabus demo scripts
│   ├── uploads/              # Local disk storage for uploaded reports
│   ├── logs/                 # Persistent log files (error.log, combined.log)
│   ├── .env.example          # Template environment variable file
│   ├── Dockerfile            # Container definition for backend
│   ├── package.json          # Backend dependencies and scripts
│   └── server.js             # Main server entry point
├── frontend/                 # React 18 + Vite SPA client
│   ├── src/
│   │   ├── components/       # Reusable UI elements (Sidebar, Topbar, etc.)
│   │   ├── context/          # React Context providers (AuthContext)
│   │   ├── hooks/            # Custom React hooks (useFetch)
│   │   ├── pages/            # View pages (Dashboard, Patients, etc.)
│   │   ├── services/         # Axios API client instance & interceptors
│   │   ├── App.jsx           # Client-side router configuration
│   │   ├── main.jsx          # React DOM root entry point
│   │   └── index.css         # Custom CSS design system
│   ├── Dockerfile            # Multi-stage container build for frontend
│   ├── index.html            # Single Page Application HTML shell
│   ├── package.json          # Frontend dependencies and scripts
│   └── vite.config.js        # Vite bundler and proxy configuration
├── docs/                     # University documentation suite
├── .github/workflows/ci.yml  # GitHub Actions CI pipeline
├── docker-compose.yml        # Multi-container orchestration
└── README.md                 # Project summary and quick start
```

### Detailed File Analysis

#### 1. `backend/server.js`
- **What it contains:** The initialization script for the Express application. It registers CORS, body parsers, Morgan/Winston request loggers, mounts the 6 API route modules, serves static uploads, and binds to port 5000.
- **Why it exists:** It is the central nervous system of the backend. Every HTTP request enters here.
- **What happens if removed:** The backend server cannot start; no APIs will respond.
- **Dependencies:** `express`, `cors`, `morgan`, `./config/db`, `./routes/*`, `./middleware/errorMiddleware`.

#### 2. `backend/config/db.js`
- **What it contains:** The asynchronous `connectDB` function that uses `mongoose.connect(process.env.MONGO_URI)`.
- **Why it exists:** Isolates the database connection logic from server routing.
- **What happens if removed:** The server cannot connect to MongoDB Atlas; database operations will fail immediately.
- **Dependencies:** `mongoose`, `process.env.MONGO_URI`.

#### 3. `backend/config/logger.js`
- **What it contains:** Winston logger instance configured with JSON format, timestamping, console output, and two file transports (`logs/error.log` and `logs/combined.log`).
- **Why it exists:** Provides enterprise-grade persistent logging without relying on volatile `console.log`.
- **What happens if removed:** Controller logging and error auditing will fail.
- **Dependencies:** `winston`, `path`, `fs`.

#### 4. `backend/config/redis.js`
- **What it contains:** The `ioredis` client configuration and helper wrapper functions: `getCache()`, `setCache()`, and `deleteCache()`.
- **Why it exists:** Encapsulates Redis caching and provides automatic fallback if Redis is offline so the server never crashes.
- **What happens if removed:** Dashboard metrics cannot be cached; caching functions in controllers will throw reference errors.
- **Dependencies:** `ioredis`.

#### 5. `backend/models/User.js`
- **What it contains:** Schema definition for user accounts (`name`, `email`, `password`, `role` supporting `['admin', 'doctor', 'patient']`), an async `pre('save')` hook for bcrypt password hashing (without legacy `next` callback parameters, preventing Mongoose 9 `SaveOptions` errors), and the `comparePassword` instance method.
- **Why it exists:** Governs user identity, security, password hashing, and permissions.
- **What happens if removed:** Authentication (registration, login, authorization) becomes impossible.
- **Dependencies:** `mongoose`, `bcryptjs`.

#### 6. `backend/models/Patient.js`
- **What it contains:** Schema for patient records (`name`, `age`, `gender`, `contact`, `address`, `bloodGroup`, `medicalHistory`, `assignedDoctor`, `isAdmitted`, `user`), indexes on name and admission status, a sparse index on `user`, and an `ageCategory` virtual property. The `user` field links a clinical record to an authenticated `User` account for patient portal access.
- **Why it exists:** Enforces schema structure, validation on patient medical records, and enables ownership isolation.
- **What happens if removed:** The core patient management feature ceases to function.
- **Dependencies:** `mongoose`, `Doctor` model reference, `User` model reference.

#### 7. `backend/models/Doctor.js`
- **What it contains:** Schema for doctors (`name`, `specialization`, `contact`, `email`, `experience`, `isAvailable`), a compound index on `{ name: 1, specialization: 1 }`, and virtual getter `experienceLabel`.
- **Why it exists:** Maintains doctor profiles referenced by patients and appointments.
- **What happens if removed:** Doctor listings fail and appointments cannot be assigned to doctors.
- **Dependencies:** `mongoose`.

#### 8. `backend/models/Appointment.js`
- **What it contains:** Schema linking `patient` ObjectId, `doctor` ObjectId, consultation `date`, `reason`, `status`, and `notes`.
- **Why it exists:** Implements relational scheduling between patients and doctors in a NoSQL database.
- **What happens if removed:** The appointment scheduling system will break.
- **Dependencies:** `mongoose`, `Patient` model, `Doctor` model.

#### 9. `backend/models/MedicalRecord.js`
- **What it contains:** Schema for patient diagnoses, prescriptions, doctor notes, and uploaded file paths (`reportFile`, `reportFileName`).
- **Why it exists:** Stores clinical consultations and links uploaded medical test files to specific patients.
- **What happens if removed:** Doctors cannot record prescriptions or attach diagnostic reports.
- **Dependencies:** `mongoose`, `Patient` model, `Doctor` model.

#### 10. `backend/middleware/authMiddleware.js`
- **What it contains:** Two middleware functions: `protect` (verifies Bearer JWT and attaches `req.user`) and `authorize(...roles)` (verifies role permissions).
- **Why it exists:** Protects private endpoints against unauthenticated requests and restricts admin actions.
- **What happens if removed:** All endpoints become publicly accessible without authentication.
- **Dependencies:** `jsonwebtoken`, `models/User.js`.

#### 11. `backend/middleware/uploadMiddleware.js`
- **What it contains:** Multer disk storage configuration, timestamped file naming, MIME type filtering (PDF, JPEG, PNG), and 5 MB size limit enforcement.
- **Why it exists:** Safely handles file upload streams on the server disk.
- **What happens if removed:** Medical report attachments cannot be uploaded.
- **Dependencies:** `multer`, `path`, `fs`.

#### 12. `backend/middleware/errorMiddleware.js`
- **What it contains:** Central 4-argument Express error handling middleware that captures Mongoose `CastError`, duplicate key `11000`, `ValidationError`, and JWT errors.
- **Why it exists:** Guarantees that any server error returns structured JSON rather than crashing the process or exposing raw HTML stack traces.
- **What happens if removed:** Uncaught errors will crash the server or hang HTTP requests.
- **Dependencies:** `../config/logger`.

#### 13. `frontend/src/services/api.js`
- **What it contains:** Central Axios HTTP client instance with base URL setup, automatic JWT injection via request interceptor, and automatic logout on 401 via response interceptor.
- **Why it exists:** Centralizes all frontend-to-backend network communication.
- **What happens if removed:** No React component will be able to fetch or send data to the backend.
- **Dependencies:** `axios`.

#### 14. `frontend/src/context/AuthContext.jsx`
- **What it contains:** React Context provider and `authReducer` state machine managing user profile, JWT token, login, logout, and session restoration from `localStorage`.
- **Why it exists:** Makes authentication state accessible across all React components without prop drilling.
- **What happens if removed:** Protected routes cannot verify session state; navigation breaks.
- **Dependencies:** `react`, `services/api.js`.

---

# SECTION C: Step-by-Step Execution Flow

### 1. Backend Server Initialization
When `npm run dev` is executed inside `backend/`:
1. `node --watch server.js` executes.
2. `require('dotenv').config()` loads environment variables from `.env` into `process.env`.
3. `connectDB()` executes, calling `mongoose.connect(process.env.MONGO_URI)`. Mongoose establishes an encrypted TLS pool to MongoDB Atlas.
4. Express app instance is created via `express()`.
5. Application-level middleware is mounted:
   - `cors()` allows incoming requests from `http://localhost:3000`.
   - `morgan()` hooks into HTTP events and pipes access logs to `logger.info()`.
   - `express.json()` and `express.urlencoded()` prepare the body parser.
   - `express.static()` maps `/uploads` to the physical disk directory.
6. The 6 modular routers are mounted at their respective base paths:
   - `/api/auth` -> `authRoutes`
   - `/api/patients` -> `patientRoutes`
   - `/api/doctors` -> `doctorRoutes`
   - `/api/appointments` -> `appointmentRoutes`
   - `/api/records` -> `recordRoutes`
   - `/api/dashboard` -> `dashboardRoutes`
7. Centralized `errorHandler` is registered as the final middleware.
8. `app.listen(PORT)` binds to port 5000 and starts accepting incoming TCP connections.

### 2. Request-Response Pipeline
When a request arrives at `GET /api/patients?name=Sharma`:
1. **Entry:** Server receives the HTTP GET request on port 5000.
2. **Logging:** Morgan and custom timestamp middleware log the request details.
3. **CORS:** CORS middleware validates that the request origin is allowed.
4. **Routing:** Express matches `/api/patients` and routes it to `patientRoutes.js`.
5. **Authentication Middleware (`protect`):**
   - Extracts the `Authorization` header (`Bearer <token>`).
   - Verifies the signature using `jwt.verify(token, JWT_SECRET)`.
   - Fetches the user document from MongoDB via `User.findById(decoded.id)`.
   - Attaches the user object to `req.user`.
   - Calls `next()` to proceed.
6. **Controller Execution (`getPatients` in `patientController.js`):**
   - Reads query parameters: `name` and pagination options.
   - Constructs a query object: `{ name: { $regex: 'Sharma', $options: 'i' } }`.
   - Executes `Patient.countDocuments(query)` to determine the total matching count.
   - Executes `Patient.find(query).populate('assignedDoctor').skip(...).limit(...)`.
7. **Database Query:** Mongoose sends the query to MongoDB Atlas, replaces `assignedDoctor` ObjectIds with actual Doctor documents, and returns the result array.
8. **Response:** Controller calls `res.json({ patients, total, page, pages })`, serializing the data into a JSON string with a `200 OK` status code.
9. **Client Receipt:** React receives the JSON response and updates component state, causing the UI table to update.

---

# SECTION D: Important Code Explained

### 1. Password Hashing Pre-Save Hook (`backend/models/User.js`)
```javascript
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});
```
- **What it does:** Automatically intercepts document saves and hashes the plaintext password using bcrypt before persisting it to MongoDB.
- **Why it is needed:** Guarantees that unhashed passwords are never written to the database, even if a developer forgets to hash it manually in a controller.
- **Mongoose 9.x Compatibility Note:** In Mongoose 9+, asynchronous pre-save middleware returns a Promise instead of taking a `next` callback parameter. Calling `next()` in an `async` function results in a `500 - TypeError: next is not a function` error because Mongoose 9 passes `SaveOptions` as the first argument. The code uses native `async`/`await` without `next()`.
- **Inputs:** The active Mongoose document (`this`).
- **Output:** Sets `this.password` to a 60-character bcrypt hash string.
- **Called by:** Triggered automatically whenever `user.save()` or `User.create()` is executed.
- **If an error occurs:** Rejects the promise, aborting the save operation.

---

### 2. Patient Data Isolation Logic (`backend/controllers/patientController.js`)
```javascript
// Patient role: returns only their own linked record
if (req.user.role === 'patient') {
  const myRecord = await Patient.findOne({ user: req.user._id }).populate(
    'assignedDoctor',
    'name specialization'
  );
  const patients = myRecord ? [myRecord] : [];
  return res.json({ patients, total: patients.length, page: 1, pages: 1 });
}
```
- **What it does:** Enforces strict privacy boundaries by checking the caller's role. If the caller is a patient, queries are automatically restricted to `{ user: req.user._id }`.
- **Cross-Patient Protection (`getPatientById`):** In `getPatientById`, the server evaluates `patient.user?.toString() !== req.user._id.toString()`. If a patient attempts to access another record by tampering with URL parameters, the server responds with HTTP `403 Forbidden` (`{ "message": "Access denied" }`).
- **Why it is needed:** Fulfills healthcare compliance requirements (e.g., HIPAA principles) ensuring patients can never inspect or alter other patients' medical histories.

### 2. JWT Generation & Verification (`backend/controllers/authController.js` & `backend/middleware/authMiddleware.js`)
```javascript
// Generation (authController.js)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Verification (authMiddleware.js)
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};
```
- **What it does:** Generates a cryptographically signed token during login and verifies that token on subsequent incoming requests.
- **Why it is needed:** Enables stateless authentication across distributed HTTP requests without storing session records on the server.
- **Inputs:** User ID for generation; HTTP `Authorization` header for verification.
- **Output:** Signed JWT string on generation; Populates `req.user` on verification.
- **Success:** Calls `next()` to execute the protected route controller.
- **Failure:** Returns a `401 Unauthorized` status with an error message.

---

### 3. File Upload Middleware (`backend/middleware/uploadMiddleware.js`)
```javascript
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});
```
- **What it does:** Intercepts incoming `multipart/form-data` file streams, checks their MIME types, limits file size to 5 MB, and saves them to disk with a collision-resistant timestamped filename.
- **Why it is needed:** Express body parsers only handle JSON and URL-encoded text. Multer is required to process multipart binary streams.
- **Inputs:** Binary file payload in form field `reportFile`.
- **Output:** Populates `req.file` with metadata (`filename`, `mimetype`, `size`, `path`).
- **Success:** Passes control to the controller with `req.file` populated.
- **Failure:** Returns a 400 error if the file is too large or uses an unsupported file extension.

---

### 4. Cache-Aside Redis Caching (`backend/controllers/dashboardController.js`)
```javascript
const getDashboardStats = async (req, res, next) => {
  try {
    const cached = await getCache('dashboard_stats');
    if (cached) {
      return res.json({ ...cached, fromCache: true });
    }

    const [patientStats] = await Patient.aggregate([...]);
    const [appointmentStats] = await Appointment.aggregate([...]);
    const totalDoctors = await Doctor.countDocuments();
    const genderDistribution = await Patient.aggregate([...]);

    const stats = { ... };
    await setCache('dashboard_stats', stats, 60); // 60 seconds TTL
    res.json(stats);
  } catch (error) {
    next(error);
  }
};
```
- **What it does:** Checks Redis for precalculated dashboard metrics before querying the database. If missing, it computes the metrics with MongoDB aggregation pipelines and caches them for 60 seconds.
- **Why it is needed:** Complex aggregation queries place high load on database CPU. Caching reduces database queries by up to 95% on high-traffic dashboards.
- **Inputs:** HTTP GET request.
- **Output:** JSON object containing clinic KPIs, plus `fromCache: true/false`.
- **Cache Invalidation:** When a new patient is added or deleted in `patientController.js`, `deleteCache('dashboard_stats')` is called to invalidate stale metrics immediately.

---

### 5. Axios Request Interceptor (`frontend/src/services/api.js`)
```javascript
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('carebase_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
```
- **What it does:** Automatically attaches the stored JWT token to the headers of every outgoing HTTP request made through `api`.
- **Why it is needed:** Eliminates the need to manually pass headers in every single component or page across the frontend.
- **Inputs:** Axios outgoing request config.
- **Output:** Modified request config with `Authorization: Bearer <token>` header attached.

---

# SECTION E: Database Understanding & Queries

### What is a Document in MongoDB?
In MongoDB, data is stored in **BSON documents**, which are binary representations of JSON objects. Unlike relational databases that store rows in rigid tables with fixed column types, MongoDB documents in a collection can have flexible fields and nested arrays.

### Example Patient Document in CareBase
```json
{
  "_id": "6724a2c0c9e77b1e4c9f1005",
  "name": "Rajesh Sharma",
  "age": 46,
  "gender": "Male",
  "contact": "9876543210",
  "address": "Flat 302, Green Avenue, Mumbai",
  "bloodGroup": "B+",
  "medicalHistory": [
    "Hypertension diagnosed 2021",
    "Type 2 Diabetes"
  ],
  "assignedDoctor": "6724a1b0c9e77b1e4c9f1001",
  "isAdmitted": true,
  "createdAt": "2026-11-01T08:30:00.000Z",
  "updatedAt": "2026-11-01T08:30:00.000Z"
}
```

### How Relationships Work: Referencing vs. Embedding
- **Referencing (`assignedDoctor`):** We store only the doctor's 12-byte `ObjectId` (`6724a1b0c9e77b1e4c9f1001`). This is normalized: if the doctor updates their phone number or specialization, the change reflects automatically across all patients without data duplication.
- **Embedding (`medicalHistory`):** Stored as a simple array of strings directly inside the document. It is read whenever the patient is retrieved, eliminating the need for an extra query or database join.

### How `populate()` Works
When querying patients:
```javascript
const patient = await Patient.findById(id).populate('assignedDoctor', 'name specialization contact');
```
Mongoose executes the initial query against the `patients` collection, reads the `assignedDoctor` ID, issues an internal query to the `doctors` collection, and substitutes the ID with the matching doctor object:
```json
{
  "name": "Rajesh Sharma",
  "assignedDoctor": {
    "_id": "6724a1b0c9e77b1e4c9f1001",
    "name": "Dr. Aarav Patel",
    "specialization": "Cardiology",
    "contact": "9123456780"
  }
}
```

---

# SECTION F: API Understanding & Testing

### Complete Endpoint Summary

| Module | Method | Endpoint | Required Role | Request Body / Query | Success Code |
|---|---|---|---|---|---|
| **Auth** | `POST` | `/api/auth/register` | Public | `{ name, email, password, role }` | `201 Created` |
| **Auth** | `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK` |
| **Auth** | `GET` | `/api/auth/me` | Doctor / Admin | None (Bearer header) | `200 OK` |
| **Patients** | `GET` | `/api/patients` | Doctor / Admin | Query: `?name=&isAdmitted=&page=&limit=` | `200 OK` |
| **Patients** | `GET` | `/api/patients/:id` | Doctor / Admin | Path: `:id` | `200 OK` |
| **Patients** | `POST` | `/api/patients` | Doctor / Admin | `{ name, age, gender, contact, ... }` | `201 Created` |
| **Patients** | `PUT` | `/api/patients/:id` | Doctor / Admin | Updated fields | `200 OK` |
| **Patients** | `DELETE` | `/api/patients/:id` | **Admin Only** | Path: `:id` | `200 OK` |
| **Doctors** | `GET` | `/api/doctors` | Doctor / Admin | None | `200 OK` |
| **Doctors** | `POST` | `/api/doctors` | **Admin Only** | `{ name, specialization, contact, email }` | `201 Created` |
| **Doctors** | `PUT` | `/api/doctors/:id` | **Admin Only** | Updated fields | `200 OK` |
| **Doctors** | `DELETE` | `/api/doctors/:id` | **Admin Only** | Path: `:id` | `200 OK` |
| **Appointments** | `GET` | `/api/appointments` | Doctor / Admin | Query: `?status=&page=&limit=` | `200 OK` |
| **Appointments** | `POST` | `/api/appointments` | Doctor / Admin | `{ patient, doctor, date, reason }` | `201 Created` |
| **Appointments** | `PUT` | `/api/appointments/:id`| Doctor / Admin | `{ status, notes }` | `200 OK` |
| **Appointments** | `DELETE` | `/api/appointments/:id`| Doctor / Admin | Path: `:id` | `200 OK` |
| **Records** | `GET` | `/api/records` | Doctor / Admin | Query: `?patientId=` | `200 OK` |
| **Records** | `POST` | `/api/records` | Doctor / Admin | Multipart form (`reportFile`, fields) | `201 Created` |
| **Records** | `GET` | `/api/records/download/:filename` | Doctor / Admin | Path: `:filename` | `200 OK` (binary) |
| **Dashboard** | `GET` | `/api/dashboard` | Doctor / Admin | None | `200 OK` |
| **Health** | `GET` | `/api/health` | Public | None | `200 OK` |

---

# SECTION G: Authentication & Authorization Flow

```
[User registers/logs in]
       │
       ▼
[Password hashed with bcrypt (Cost factor: 10)]
       │
       ▼
[JWT generated with payload: { id: user._id } signed by JWT_SECRET, 7-day expiry]
       │
       ▼
[Client receives JWT -> stores in localStorage as 'carebase_token']
       │
       ▼
[Next API Request -> Axios Interceptor attaches header: 'Authorization: Bearer <token>']
       │
       ▼
[Express Server receives request]
       │
       ▼
[protect middleware: verifies signature with jwt.verify(token, JWT_SECRET)]
       ├── Invalid / Expired? -> Returns 401 Unauthorized
       └── Valid? -> Fetches user without password -> Attaches to req.user -> Calls next()
             │
             ▼
[authorize('admin') middleware: checks if req.user.role === 'admin']
       ├── Not Admin? -> Returns 403 Forbidden
       └── Admin? -> Calls next() -> Controller executes action
```

---

# SECTION H: Troubleshooting Common Issues

### 1. `Error: listen EADDRINUSE: address already in use :::5000`
- **Cause:** Another instance of Node or a background service is already bound to port 5000.
- **Solution (PowerShell):**
  ```powershell
  Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force
  ```

### 2. `MongooseServerSelectionError: connection timed out`
- **Cause:** MongoDB Atlas firewall is blocking your current public IP address.
- **Solution:** Open MongoDB Atlas -> **Network Access** -> Click **Add IP Address** -> Select **Allow Access From Anywhere** (`0.0.0.0/0`) for development.

### 3. `JsonWebTokenError: invalid signature`
- **Cause:** The `JWT_SECRET` in `backend/.env` was modified after the token was issued, or the token was truncated in transit.
- **Solution:** Clear browser `localStorage` by logging out, or run `localStorage.clear()` in the browser developer console, then log in again.

### 4. `CORS policy: No 'Access-Control-Allow-Origin' header is present`
- **Cause:** The `CLIENT_URL` in `backend/.env` does not match the frontend origin (e.g., frontend running on port 3001 instead of 3000).
- **Solution:** Update `CLIENT_URL=http://localhost:3001` in `backend/.env` and restart the backend server.

---

# SECTION I: Core Technology Concepts Explained Simply

- **Node.js:** A runtime environment that allows JavaScript to run on the server side, outside of a web browser.
- **Event Loop:** The mechanism that allows Node.js to perform non-blocking I/O operations by offloading tasks to the system kernel whenever possible.
- **Express Middleware:** Functions that run in sequence between the time a server receives an HTTP request and the time it returns a response.
- **RESTful API:** An architectural style that uses standard HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) to perform operations on resources represented by URLs.
- **JSON (JavaScript Object Notation):** A lightweight, human-readable data format used to transmit data between server and client.
- **Mongoose ODM:** A library that provides a structured schema layer and data validation on top of MongoDB's flexible document model.
- **Bcrypt Hashing:** A one-way cryptographic hash function designed specifically for secure password storage with built-in salting and adjustable iteration costs.
- **JSON Web Token (JWT):** A signed, self-contained token used to securely transmit claims between client and server without server-side session state.
- **React Components & State:** Components are reusable user interface building blocks; state is data managed internally by a component that triggers a UI re-render when changed.
- **Redis In-Memory Caching:** A high-speed in-memory key-value database used to store frequently requested data temporarily, reducing database load.
- **Docker & Containers:** A tool that packages an application and all its dependencies together into a standardized unit (a container) to ensure it runs reliably on any system.
