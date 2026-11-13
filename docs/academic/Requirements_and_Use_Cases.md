# CareBase — Software Requirements Specification and Use Case Catalog

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Project:** CareBase – Patient Record and Healthcare Management System  
**Document Type:** Formal Requirements & Traceability Specification  
**Target Audience:** University Evaluators, Academic Examiners, System Auditors

---

## 1. System Overview & Actors

CareBase is an electronic patient record management platform designed to streamline clinical workflows within outpatient clinics and hospital wards. The system enforces strict Role-Based Access Control (RBAC) across four identified actor categories:

### 1.1 Actor Definitions

| Actor | Category | Description & Authority |
|---|---|---|
| **Guest / Anonymous User** | Unauthenticated | Any visitor accessing the application via web browser or REST API client prior to authentication. Authority is limited to registration, login, and system health checks. |
| **Patient (`patient`)** | Authenticated User | A registered healthcare recipient. Authority is strictly confined to viewing their own personal profile, linked consultation records, assigned doctor, and scheduled appointments. Denied all write operations on clinical databases. |
| **Doctor (`doctor`)** | Authenticated Staff | A verified medical practitioner. Authority encompasses clinic-wide patient browsing, patient admission management, consultation record creation, diagnostic report uploads, and appointment status transitions. Restricted from deleting patients or modifying physician rosters. |
| **Administrator (`admin`)** | Authenticated Staff | A clinical supervisor or system administrator possessing supreme operational privileges, including physician directory management (create, update, delete), patient record deletion, and full system analytics access. |

---

## 2. Functional Requirements Specification

Each requirement is assigned a permanent identifier (`FR-XX`) for traceability:

### 2.1 Authentication & Identity Subsystem
- **FR-01 (User Registration):** The system shall allow unauthenticated users to register an account by submitting full name, email, password (min 6 characters), and role (`doctor`, `admin`, or `patient`).
- **FR-02 (Password Hashing):** The system shall cryptographically salt and hash all user passwords using `bcryptjs` (cost factor 10) prior to persisting to MongoDB. Plaintext passwords shall never be stored or logged.
- **FR-03 (Token Issuance & Login):** The system shall authenticate valid email/password combinations and issue a signed JSON Web Token (JWT) with a 7-day expiration time containing user ID.
- **FR-04 (Role-Based Route Protection):** The system shall intercept incoming protected requests, decode the JWT Bearer token, attach user identity to the request context, and reject unauthorized actions with HTTP 403 Forbidden.

### 2.2 Patient Management Subsystem
- **FR-05 (Patient Record Creation):** The system shall allow Doctors and Administrators to enroll new patients with name, age (0–150), gender, 10-digit contact, address, blood group, medical history tags, and assigned doctor.
- **FR-06 (Patient Scoping & Roster Browsing):**
  - Doctors and Administrators shall view all hospital patients with regex name search, admission status filtering, and pagination.
  - Patients shall only receive their own linked clinical record (`{ user: req.user._id }`).
- **FR-07 (Patient Record Ownership Isolation):** The system shall reject any request where a user with role `patient` attempts to inspect (`GET /api/patients/:id`) another patient's document ID with HTTP 403 Forbidden (`{ "message": "Access denied" }`).
- **FR-08 (Exclusive Patient Deletion):** The system shall restrict patient profile deletion (`DELETE /api/patients/:id`) exclusively to users possessing the `admin` role.

### 2.3 Medical Practitioner Subsystem
- **FR-09 (Doctor Directory):** The system shall maintain physician profiles including name, medical specialization, contact number, email, years of experience, and availability flag.
- **FR-10 (Doctor Administration):** The system shall restrict creating (`POST /api/doctors`), updating (`PUT /api/doctors/:id`), and deleting (`DELETE /api/doctors/:id`) doctor profiles to the `admin` role.

### 2.4 Clinical Consultations & Diagnostic Reports Subsystem
- **FR-11 (Appointment Lifecycle):** The system shall allow Doctors and Admins to book appointments and update statuses across defined lifecycle states: `pending`, `confirmed`, `completed`, and `cancelled`. Patients shall only view their own appointments.
- **FR-12 (Medical Records & File Ingestion):** The system shall permit Doctors and Admins to create clinical consultation entries containing diagnosis, prescription, and optional multipart diagnostic files (PDF, JPEG, PNG capped at 5 MB) handled via Multer disk storage.
- **FR-13 (Authenticated Report Download):** The system shall stream uploaded diagnostic files through an authenticated endpoint (`GET /api/records/download/:filename`), preserving MIME content-disposition headers.

### 2.5 Executive Analytics Subsystem
- **FR-14 (Real-Time Aggregations & Caching):** The system shall compute total patients, admitted counts, doctor counts, appointment breakdowns, and gender distributions using MongoDB Aggregation Pipelines, caching results in Redis for 60 seconds with automatic cache invalidation upon patient writes.

---

## 3. Non-Functional Requirements Specification

- **NFR-01 (Security & Least Privilege):** The system shall enforce the principle of least privilege across all API routes. Passwords shall be masked (`select: false`), and tokens shall be transmitted via HTTPS / HTTP Authorization headers.
- **NFR-02 (Performance & Latency):** Cached dashboard requests shall respond in less than 50 ms. Cold aggregation requests shall complete in under 300 ms.
- **NFR-03 (Fault Tolerance & Graceful Degradation):** In the event of Redis downtime, the system shall continue servicing all API requests through direct database queries without throwing uncaught exceptions.
- **NFR-04 (Input Sanitization & Validation):** All incoming request payloads shall be validated server-side using `express-validator` and Mongoose schema constraints to prevent injection attacks and malformed database records.
- **NFR-05 (Auditability & Structured Logging):** The system shall record all incoming HTTP requests and application errors using Winston with timestamps, HTTP methods, route URLs, and status codes.
- **NFR-06 (Portability & Containerization):** The entire application stack (backend, frontend, Redis) shall be reproducible and deployable via Docker and Docker Compose.
- **NFR-07 (Data Integrity & Unique Constraints):** The database shall enforce unique indexes on `User.email` and `Doctor.email`, and a sparse unique index on `Patient.user`.
- **NFR-08 (User Interface Responsiveness):** The client interface shall render seamlessly across desktop (>=1200px), tablet (768px–1199px), and mobile (<=767px) viewports using Bootstrap 5 grid layouts.

---

## 4. Formal Use Case Catalog

### Use Case UC-01: Patient Self-Registration & Portal Access
- **Primary Actor:** Patient
- **Preconditions:** Unauthenticated visitor on the web application.
- **Main Success Scenario:**
  1. Patient navigates to `/register` and selects "Patient (Self Registration)".
  2. Patient inputs full name, unique email, and password (>= 6 characters).
  3. Client posts credentials to `POST /api/auth/register`.
  4. Server hashes password with bcrypt, saves User document with `role: 'patient'`, and returns JWT.
  5. Client stores token and navigates directly to `/patient-dashboard`.
  6. Patient views personal health summary card and upcoming appointments.
- **Alternate Flow (Email Already Registered):**
  3a. Server detects unique index violation on `email`.
  3b. Server returns HTTP 400 (`Email already registered`).
  3c. Client displays error banner and retains user input for correction.
- **Postconditions:** User record created in MongoDB; patient session active in browser.

---

### Use Case UC-02: Patient Record Ownership & Privacy Enforcement
- **Primary Actor:** Patient
- **Preconditions:** Patient logged in with valid JWT token.
- **Main Success Scenario:**
  1. Patient navigates to `/patient-dashboard`.
  2. Client executes `GET /api/patients`.
  3. Server identifies `req.user.role === 'patient'` and executes `Patient.findOne({ user: req.user._id })`.
  4. Server returns only the caller's linked clinical document.
- **Alternate Flow (URL Tampering / Attempted Cross-Patient Access):**
  1a. Patient manually navigates to `/patients/6724a2c0c9e77b1e4c9f9999` (another patient's ID).
  1b. Server executes `Patient.findById(id)` and compares `patient.user` with `req.user._id`.
  1c. Since IDs do not match, server halts request and returns HTTP 403 (`{ "message": "Access denied" }`).
  1d. Client displays error alert and prevents data exposure.
- **Postconditions:** Privacy of other patients' records is strictly maintained.

---

### Use Case UC-03: Medical Record Creation with Diagnostic File Upload
- **Primary Actor:** Doctor
- **Preconditions:** Doctor logged in with valid JWT token.
- **Main Success Scenario:**
  1. Doctor navigates to `/records` and clicks "+ Add Record".
  2. Doctor selects patient, doctor, inputs diagnosis, prescription, and attaches ECG PDF report.
  3. Client submits multipart form payload via `XMLHttpRequest` to track upload byte transfer.
  4. Client renders animated progress bar indicating 0% to 100% upload completion.
  5. Multer validates file MIME type and writes file to `backend/uploads/` with unique timestamp.
  6. Server creates `MedicalRecord` document referencing patient, doctor, and uploaded filename.
  7. Server returns HTTP 201 Created; table updates with new record and download link.
- **Alternate Flow (Invalid File Type):**
  5a. Doctor attaches unsupported file type (e.g., `.exe` or `.zip`).
  5b. Multer file filter rejects upload and invokes error handler with HTTP 400.
  5c. Client displays error alert: `Only PDF and image files are allowed`.
- **Postconditions:** Consultation record saved; file stored safely on server disk.

---

### Use Case UC-04: Clinical Appointment Scheduling & Status Transition
- **Primary Actor:** Doctor or Administrator
- **Preconditions:** Staff user authenticated.
- **Main Success Scenario:**
  1. Staff navigates to `/appointments`.
  2. Staff inputs consultation date, selects patient and doctor from dropdowns, and submits.
  3. Server validates ISO8601 date and references; creates `Appointment` with initial status `pending`.
  4. On consultation day, doctor updates appointment status to `confirmed`, and finally `completed`.
  5. Server updates database and updates dashboard metric counts.
- **Postconditions:** Appointment lifecycle tracked from booking to completion.

---

### Use Case UC-05: Real-Time Executive KPI Dashboard Viewing
- **Primary Actor:** Administrator or Doctor
- **Preconditions:** Staff user authenticated.
- **Main Success Scenario:**
  1. Staff navigates to `/dashboard`.
  2. Client issues `GET /api/dashboard`.
  3. Backend checks Redis cache for key `dashboard_stats`.
  4. If found (Cache Hit), returns cached metrics with flag `{ fromCache: true }`.
  5. If absent (Cache Miss), executes MongoDB aggregation pipelines (`$group`, `$sum`, `$cond`), stores result in Redis with 60-second TTL, and returns JSON.
  6. Client renders metric cards (Total Patients, Admitted Count, Total Doctors, Appointment Breakdown) and gender distribution table.
- **Postconditions:** Operational KPIs visualized with minimal database overhead.

---

## 5. Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Implementation Source Files | Verification Test ID |
|---|---|---|:---:|
| **FR-01** | User Registration (Admin, Doctor, Patient) | `backend/controllers/authController.js`, `frontend/src/pages/Register.jsx` | TC-01, TC-03 |
| **FR-02** | bcrypt Password Hashing (Cost 10) | `backend/models/User.js` (pre-save hook) | TC-02 |
| **FR-03** | Stateless JWT Authentication (7-day TTL) | `backend/controllers/authController.js`, `backend/middleware/authMiddleware.js` | TC-02 |
| **FR-04** | Role-Based Access Control Middleware | `backend/middleware/authMiddleware.js` (`protect`, `authorize`) | TC-03 |
| **FR-05** | Patient Demographic & Medical Enrollment | `backend/controllers/patientController.js`, `backend/models/Patient.js` | TC-04, TC-05 |
| **FR-06** | Patient Roster Scoping & Personal Filter | `backend/controllers/patientController.js` (`getPatients`) | TC-05 |
| **FR-07** | Cross-Patient Record Isolation (403 Guard) | `backend/controllers/patientController.js` (`getPatientById`) | TC-05 |
| **FR-08** | Exclusive Patient Deletion for Admins | `backend/routes/patientRoutes.js` (`authorize('admin')`) | TC-01 |
| **FR-09** | Doctor Directory Listing & Specializations | `backend/models/Doctor.js`, `backend/controllers/doctorController.js` | TC-01 |
| **FR-10** | Admin-Restricted Doctor Management | `backend/routes/doctorRoutes.js` (`authorize('admin')`) | TC-01 |
| **FR-11** | Appointment Booking & State Management | `backend/models/Appointment.js`, `backend/controllers/appointmentController.js` | TC-01 |
| **FR-12** | Multer Multipart Diagnostic File Ingestion | `backend/middleware/uploadMiddleware.js`, `backend/controllers/recordController.js` | TC-01 |
| **FR-13** | Authenticated Diagnostic Report Download | `backend/routes/recordRoutes.js` (`/download/:filename`) | TC-01 |
| **FR-14** | MongoDB Aggregations & Redis Caching | `backend/controllers/dashboardController.js`, `backend/config/redis.js` | TC-01 |
| **NFR-01** | Least Privilege & Secret Sanitization | `backend/models/User.js`, `.gitignore`, `backend/.env.example` | TC-02 |
| **NFR-03** | Redis Graceful Fallback Handling | `backend/config/redis.js` (`lazyConnect: true`, `retryStrategy: null`) | TC-01 |
| **NFR-06** | Docker & Compose Multi-Tier Builds | `Dockerfile`, `docker-compose.yml` | TC-06 |
| **NFR-08** | Client-Side SPA Responsiveness | `frontend/src/index.css`, Bootstrap 5 Components | TC-06 |

