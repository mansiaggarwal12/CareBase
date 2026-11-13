# CareBase — Patient Record and Healthcare Management System

A production-grade, monolithic full-stack MERN application developed for university Back End Engineering. CareBase delivers electronic patient record management, clinical appointment scheduling, medical file uploads, role-based access control across three user tiers (Admin, Doctor, Patient), MongoDB aggregation analytics, and optional Redis caching.

---

## Table of Contents
- [Quick Start](#quick-start)
- [System Architecture & Tech Stack](#system-architecture--tech-stack)
- [User Roles & Access Control](#user-roles--access-control)
- [API Endpoints Summary](#api-endpoints-summary)
- [Project Structure](#project-structure)
- [Environment Configuration](#environment-configuration)
- [Testing & Quality Verification](#testing--quality-verification)
- [Demonstrated Core Concepts](#demonstrated-core-concepts)
- [Documentation Index](#documentation-index)
- [Known Limitations](#known-limitations)

---

## Quick Start

### Prerequisites
- **Node.js**: v18.x or higher (tested on Node 20 & 22)
- **NPM**: v9.x or higher
- **MongoDB**: MongoDB Atlas cloud cluster (or local MongoDB 6+)
- **Redis** *(Optional)*: Redis 7+ (application gracefully bypasses cache if Redis is offline)

---

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Open .env and configure MONGO_URI and JWT_SECRET (placeholders provided)
npm install
npm run dev        # Starts Express server on http://localhost:5000 with --watch
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev        # Starts Vite dev server on http://localhost:3000
```

### 3. Docker Compose (Full Stack)

```bash
# From project root
cp backend/.env.example backend/.env
# Configure your MONGO_URI and JWT_SECRET in backend/.env
docker-compose up --build
```
- Frontend: `http://localhost` (port 80 via Nginx)
- Backend API: `http://localhost:5000`
- Redis: `localhost:6379`

---

## System Architecture & Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Runtime** | Node.js | >=18.0.0 | Asynchronous event-driven JavaScript engine |
| **Backend Framework** | Express.js | ^5.3.0 | RESTful routing, custom middleware pipeline |
| **Database** | MongoDB Atlas | Cloud v7/v8 | NoSQL document database with ACID transactions |
| **ODM** | Mongoose | ^9.11.4 | Strict schema enforcement, virtuals, async hooks |
| **Authentication** | JWT & bcryptjs | jsonwebtoken ^9.0.3, bcryptjs ^3.0.3 | Stateless token authorization, 10-round salted hashing |
| **Input Validation** | express-validator | ^7.3.2 | Declarative server-side request sanitization |
| **File Handling** | Multer | ^2.5.0 | Multipart form-data parser with disk storage & MIME checks |
| **Logging** | Winston & Morgan | winston ^3.19.0, morgan ^1.12.1 | Structured JSON file logging + HTTP access streaming |
| **Caching** | Redis (ioredis) | ioredis ^6.0.0 | In-memory key-value caching with 60s TTL for KPI metrics |
| **Frontend UI** | React | ^18.x / ^19.x | Declarative Single Page Application (functional components) |
| **Frontend Tooling**| Vite | ^8.3.5 | Fast ESM-based frontend build system & hot reload |
| **Styling** | Bootstrap 5 | ^5.3.8 | Responsive UI components, grid layout, clean cards |
| **CI/CD** | GitHub Actions | actions/checkout@v4 | Automated backend lint/check, frontend build, Docker build |

---

## User Roles & Access Control

CareBase implements a strict 3-tier Role-Based Access Control (RBAC) model:

| Capability | Administrator (`admin`) | Doctor (`doctor`) | Patient (`patient`) |
|---|:---:|:---:|:---:|
| **Patient Registration** | Create & Manage | Create & Manage | Self-register user account |
| **Patient Roster View** | View All Patients | View All Patients | View **Own Linked Record Only** |
| **Update Patient Profile** | Allowed | Allowed | Denied (Read-only) |
| **Delete Patient Record** | **Allowed (Exclusive)** | Denied | Denied |
| **Doctor Directory** | Add, Edit, Delete | View Directory Only | View Directory Only |
| **Book Appointments** | Allowed | Allowed | Denied (Contact Clinic) |
| **View Appointments** | All Appointments | All Appointments | **Own Appointments Only** |
| **Update / Cancel Appointments** | Allowed | Allowed | Denied |
| **Create Medical Records** | Allowed | Allowed | Denied |
| **Upload Diagnostic Reports** | Allowed | Allowed | Denied |
| **View / Download Records** | All Records | All Records | **Own Records Only** |
| **System Dashboard** | Clinical KPIs & Stats | Clinical KPIs & Stats | Dedicated Personal Health Portal |

---

## API Endpoints Summary

| Method | Endpoint | Authorization | Description & Ownership Scope |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user (`admin`, `doctor`, or `patient`) |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue 7-day signed JWT |
| `GET` | `/api/auth/me` | JWT | Get authenticated user profile (`req.user`) |
| `GET` | `/api/patients` | JWT | List patients (Doctors/Admins see all; Patients see own linked record) |
| `POST` | `/api/patients` | `admin`, `doctor` | Create new patient record |
| `GET` | `/api/patients/:id` | JWT | Retrieve patient details (Patients restricted to own record ID) |
| `PUT` | `/api/patients/:id` | `admin`, `doctor` | Update patient record (including linking user account) |
| `DELETE` | `/api/patients/:id` | `admin` | Soft/hard delete patient record |
| `GET` | `/api/doctors` | JWT | List doctors (sorted by name) |
| `GET` | `/api/doctors/:id` | JWT | Retrieve individual doctor profile |
| `POST` | `/api/doctors` | `admin` | Add new doctor profile |
| `PUT` | `/api/doctors/:id` | `admin` | Update doctor information |
| `DELETE` | `/api/doctors/:id` | `admin` | Remove doctor from system |
| `GET` | `/api/appointments` | JWT | List appointments (Patients see only their appointments) |
| `POST` | `/api/appointments` | `admin`, `doctor` | Schedule consultation appointment |
| `GET` | `/api/appointments/:id`| JWT | Get appointment details (Patients restricted to own ID) |
| `PUT` | `/api/appointments/:id`| `admin`, `doctor` | Update appointment status (`pending`, `confirmed`, etc.) |
| `DELETE`| `/api/appointments/:id`| `admin`, `doctor` | Cancel / remove appointment |
| `GET` | `/api/records` | JWT | List medical records (Patients see only their records) |
| `POST` | `/api/records` | `admin`, `doctor` | Create medical record with optional Multer file upload |
| `GET` | `/api/records/:id` | JWT | Get medical record by ID (Patients restricted to own record) |
| `PUT` | `/api/records/:id` | `admin`, `doctor` | Update medical record or attached report |
| `DELETE`| `/api/records/:id` | `admin`, `doctor` | Delete medical record |
| `GET` | `/api/records/download/:filename` | JWT | Stream / download attached PDF or image report |
| `GET` | `/api/dashboard` | JWT | Real-time system analytics with Redis caching |
| `GET` | `/api/health` | Public | API health check status |

---

## Project Structure

```
CareBase/
├── .github/
│   └── workflows/ci.yml         # GitHub Actions CI workflow
├── backend/
│   ├── config/
│   │   ├── db.js                # Mongoose connection to MongoDB Atlas
│   │   ├── logger.js            # Winston structured logger configuration
│   │   └── redis.js             # ioredis client with graceful degradation
│   ├── controllers/
│   │   ├── appointmentController.js  # Appointment logic with patient isolation
│   │   ├── authController.js         # JWT issue, login, and registration
│   │   ├── dashboardController.js    # Aggregation pipelines + Redis cache
│   │   ├── doctorController.js       # Doctor directory CRUD
│   │   ├── patientController.js      # Patient records with ownership checks
│   │   └── recordController.js       # Medical records & Multer integration
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification (`protect`) & RBAC (`authorize`)
│   │   ├── errorMiddleware.js   # Centralized error handler (CastError, 11000, JWT)
│   │   └── uploadMiddleware.js  # Multer disk storage and MIME-type filter
│   ├── models/
│   │   ├── Appointment.js       # Appointment schema with status indexes
│   │   ├── Doctor.js            # Doctor schema with compound index
│   │   ├── MedicalRecord.js     # Medical history, prescriptions, file links
│   │   ├── Patient.js           # Patient demographics, medicalHistory, user ref
│   │   └── User.js              # User auth schema with bcrypt async pre-save
│   ├── routes/
│   │   ├── appointmentRoutes.js # Express router for appointments
│   │   ├── authRoutes.js        # Express router for auth
│   │   ├── dashboardRoutes.js   # Express router for dashboard KPIs
│   │   ├── doctorRoutes.js      # Express router for doctors
│   │   ├── patientRoutes.js     # Express router for patient records
│   │   └── recordRoutes.js      # Express router for medical records
│   ├── utils/
│   │   ├── nodeDemo.js          # Core Node.js demo (Streams, Buffer, Events)
│   │   └── patientUtils.js      # CommonJS helper functions
│   ├── logs/                    # Runtime Winston logs (combined.log, error.log)
│   ├── uploads/                 # Uploaded clinical PDF/image reports
│   ├── .env.example             # Safe template for backend environment variables
│   ├── Dockerfile               # Backend container definition
│   ├── package.json             # Backend dependencies and scripts
│   └── server.js                # Express application entry point
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI (Sidebar, Topbar, Spinner, etc.)
│   │   ├── context/             # AuthContext (JWT management via useReducer)
│   │   ├── hooks/               # Custom React hooks (useFetch)
│   │   ├── pages/
│   │   │   ├── Appointments.jsx # Clinical appointment management
│   │   │   ├── Dashboard.jsx    # Admin/Doctor KPI dashboard
│   │   │   ├── Doctors.jsx      # Doctor management (Admin only)
│   │   │   ├── Login.jsx        # Login page with role-based redirection
│   │   │   ├── PatientDashboard.jsx # Dedicated patient self-service portal
│   │   │   ├── PatientDetail.jsx# Detailed patient view with medical history
│   │   │   ├── PatientForm.jsx  # Add/Edit patient form
│   │   │   ├── Patients.jsx     # Patient roster with search and pagination
│   │   │   ├── Records.jsx      # Medical records & file upload progress
│   │   │   └── Register.jsx     # User registration with role selection
│   │   ├── services/            # Axios API client with auth interceptors
│   │   ├── App.jsx              # Application router and protected route wrappers
│   │   └── main.jsx             # React DOM entry point
│   ├── Dockerfile               # Frontend multi-stage Nginx container
│   ├── package.json             # Frontend dependencies and scripts
│   └── vite.config.js           # Vite configuration with API proxy
├── docs/                        # Official Technical Documentation Track
│   ├── API_Reference.md         # Complete REST API reference
│   ├── Architecture_and_Data_Flow.md # Architecture & sequence diagrams
│   ├── CareBase_Technical_Guide.md   # System design & developer guide
│   ├── Change_Log.md            # Verified chronological changes
│   ├── Project_File_Guide.md    # Source file directory & module guide
│   ├── Setup_and_Execution_Guide.md  # Detailed setup, config & troubleshooting
│   ├── Testing_and_Quality.md   # Testing strategies & execution results
│   ├── generate_docx.py         # Utility script to compile academic report to DOCX
│   └── academic/                # Academic Evaluation Documentation Track
│       ├── Academic_Change_Record.md # Academic impact of technical changes
│       ├── Academic_Project_Report.md# Formal academic project report
│       ├── CareBase_Academic_Report.docx # Formatted Word report for submission
│       ├── Project_Demonstration_Guide.md # Step-by-step viva presentation guide
│       ├── Requirements_and_Use_Cases.md  # Formal SRS & traceability matrix
│       ├── Syllabus_Coverage_Matrix.md    # Course syllabus mapping
│       └── Viva_Questions_and_Answers.md  # Viva preparation Q&A guide
├── docker-compose.yml           # Multi-container orchestration (App + Redis)
├── .gitignore                   # Ignore node_modules, .env, logs, uploads
└── README.md                    # Project README
```

---

## Environment Configuration

Create a `.env` file inside `backend/` using the following required variables:

| Variable | Description | Safe Example / Placeholder |
|---|---|---|
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<username>:<password>@cluster0.mongodb.net/carebase?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret key for signing JSON Web Tokens | `your_secure_jwt_secret_key_min_32_characters` |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` |
| `CLIENT_URL` | Frontend URL allowed by CORS | `http://localhost:3000` |
| `REDIS_HOST` | Redis server hostname *(optional)* | `127.0.0.1` |
| `REDIS_PORT` | Redis server port *(optional)* | `6379` |

> [!CAUTION]
> Never commit real database passwords or JWT secrets to version control. Keep `.env` included in `.gitignore`.

---

## Testing & Quality Verification

To verify backend modules and database integrity:

```bash
# 1. Syntax & module load check
cd backend
node -e "require('./models/User'); require('./models/Patient'); require('./controllers/patientController'); console.log('Backend OK')"

# 2. Verify frontend production build
cd ../frontend
npm run build
```

See [docs/Testing_and_Quality.md](docs/Testing_and_Quality.md) for full test suites, manual verification procedures, and actual execution logs.

---

## Demonstrated Core Concepts

1. **Mongoose 9.x Middleware:** `User.js` utilizes async/promise pre-save hooks without outdated callback parameters, correctly preventing `next is not a function` runtime exceptions.
2. **Node.js Core APIs:** Run `node backend/utils/nodeDemo.js` to observe native `EventEmitter`, `Streams`, `Buffers`, and `fs`/`path` operations.
3. **MongoDB Aggregation:** Real-time KPI analytics computed using `$group` and conditional `$cond` pipeline operators in `dashboardController.js`.
4. **Redis Cache-Aside:** 60-second TTL caching on dashboard statistics with seamless in-memory fallback when Redis is absent.
5. **Secure Multipart File Streaming:** Handled by Multer in `uploadMiddleware.js` with 5 MB file size limit and strict MIME validation (`application/pdf`, `image/*`).

---

## Documentation Index

CareBase maintains two distinct documentation tracks tailored for specific audiences:

### A. Official Technical Documentation (For Developers & Maintainers)
- [CareBase Technical Guide](docs/CareBase_Technical_Guide.md)
- [REST API Reference](docs/API_Reference.md)
- [Architecture & Data Flow](docs/Architecture_and_Data_Flow.md)
- [Project File Guide](docs/Project_File_Guide.md)
- [Setup & Execution Guide](docs/Setup_and_Execution_Guide.md)
- [Testing & Quality Assurance](docs/Testing_and_Quality.md)
- [Change Log](docs/Change_Log.md)

### B. Academic Documentation (For Faculty, Evaluators & Viva Reviewers)
- [Academic Project Report (Markdown)](docs/academic/Academic_Project_Report.md)
- [Academic Project Report (DOCX)](docs/academic/CareBase_Academic_Report.docx)
- [Software Requirements & Use Cases](docs/academic/Requirements_and_Use_Cases.md)
- [Syllabus Coverage Matrix](docs/academic/Syllabus_Coverage_Matrix.md)
- [Viva Questions & Answers](docs/academic/Viva_Questions_and_Answers.md)
- [Project Demonstration Guide](docs/academic/Project_Demonstration_Guide.md)
- [Academic Change Record](docs/academic/Academic_Change_Record.md)

---

## Known Limitations

1. **Redis Caching Scope:** Redis is presently configured exclusively for dashboard KPI statistics; patient rosters and appointment records query MongoDB directly to ensure real-time clinical consistency.
2. **Patient Account Association:** Patient user accounts do not auto-create clinical patient records upon registration because demographic fields (age, gender, emergency contact) are mandatory in `Patient.js`. An administrator or doctor links the patient user account to the clinical record by setting `patient.user = userId`.
3. **Frontend Action Guards:** Although backend authorization reliably blocks unauthorized actions (`403 Forbidden`), some UI buttons (e.g. "+ Add Record" on the medical records page) remain visible to patients if they navigate directly to `/records`. The dedicated `/patient-dashboard` view is the primary interface for patients.
