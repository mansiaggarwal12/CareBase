# 05. Feature-by-Feature Functional and Technical Breakdown

This document provides a detailed investigation of every functional feature implemented in **CareBase**, documenting its frontend presentation, backend execution, validation, database operations, and operational status.

---

## 1. Feature Map Overview

```
CareBase Feature Matrix
├── Module A: Authentication & User Accounts
│   ├── User Registration (Doctor, Admin, Patient)
│   ├── User Login & Session Management
│   └── Profile Retrieval (/api/auth/me)
├── Module B: Hospital Dashboard & Analytics
│   ├── Hospital Aggregate Metrics
│   ├── Patient Gender Demographics
│   └── Redis Performance Caching
├── Module C: Patient Management
│   ├── Patient Directory & Pagination
│   ├── Name Text Search
│   ├── Inpatient/Outpatient Admission Filter
│   ├── Add New Patient Profile
│   ├── Patient Detail Dossier
│   ├── Update Patient Clinical Profile
│   └── Delete Patient (Admin Only)
├── Module D: Doctor Directory & Management
│   ├── Doctor Directory View
│   ├── Add Doctor Profile (Admin Only)
│   ├── Edit Doctor Profile (Admin Only)
│   └── Delete Doctor Profile (Admin Only)
├── Module E: Clinical Appointments
│   ├── Appointment Listing & Pagination
│   ├── Filter by Status
│   ├── Schedule Appointment (Doctor/Admin)
│   ├── Update Appointment Status & Notes
│   └── Cancel Appointment
├── Module F: Medical Diagnostic Records
│   ├── Clinical Encounters Listing
│   ├── Create Record with Diagnosis & Prescription
│   ├── Medical Report File Upload (PDF/Image)
│   ├── Static File Serving & Download
│   └── Delete Medical Record
└── Module G: Patient Self-Service Portal
    ├── Personal Clinical Dossier View
    ├── My Appointments View
    └── My Medical Records & Report Downloads
```

---

## 2. In-Depth Module Breakdown

### 2.1 Module A: Authentication & User Accounts

#### Feature A.1: User Registration
- **Description**: Allows new users to create accounts by specifying name, email, password, and system role.
- **Access**: Public.
- **Frontend Implementation**: `frontend/src/pages/Register.jsx`. Validates matching passwords, checks minimum length of 6 characters, and calls `register()` in `AuthContext.jsx`.
- **Backend Implementation**: `backend/controllers/authController.js` (`register`). Checks existing email conflicts (`User.findOne({ email })`), hashes password via Mongoose pre-save hook, and saves user to MongoDB.
- **Endpoint**: `POST /api/auth/register`.
- **Validation**:
  - `name`: Not empty, trimmed.
  - `email`: Valid email format via `express-validator`.
  - `password`: Minimum 6 characters.
- **Status**: **Fully Functional**.
- **Known Gap**: The role selector allows self-selecting `admin`, creating an administrative privilege escalation risk.

#### Feature A.2: User Login
- **Description**: Authenticates users using email and password, returning a JWT.
- **Access**: Public.
- **Frontend Implementation**: `frontend/src/pages/Login.jsx`. Captures email/password, dispatches `login()` in `AuthContext`, saves token and user info to `localStorage`, and redirects based on user role.
- **Backend Implementation**: `backend/controllers/authController.js` (`login`). Finds user including hidden password field (`User.findOne({ email }).select('+password')`), executes `bcrypt.compare()`, and signs JWT with 7-day expiration.
- **Endpoint**: `POST /api/auth/login`.
- **Validation**: Email must be valid email format; password is required.
- **Status**: **Fully Functional**.

#### Feature A.3: Get Current User Profile
- **Description**: Retrieves current logged-in user profile from the database based on token claims.
- **Access**: Protected (any authenticated role).
- **Backend Implementation**: `backend/controllers/authController.js` (`getMe`). Returns `req.user`.
- **Endpoint**: `GET /api/auth/me`.
- **Status**: **Fully Functional**.

---

### 2.2 Module B: Hospital Dashboard & Analytics

#### Feature B.1: Hospital Summary Metrics
- **Description**: Real-time aggregate count of patients, admitted patients, doctors, total appointments, pending appointments, and completed appointments.
- **Access**: Protected (`admin` and `doctor` roles; patient role is directed to portal).
- **Frontend Implementation**: `frontend/src/pages/Dashboard.jsx`. Renders 6 metric cards, a Redis cache hit indicator, and a gender distribution breakdown.
- **Backend Implementation**: `backend/controllers/dashboardController.js` (`getDashboardStats`).
- **Endpoint**: `GET /api/dashboard`.
- **Database Operations**:
  - `Patient.countDocuments()`
  - `Patient.countDocuments({ isAdmitted: true })`
  - `Doctor.countDocuments()`
  - `Appointment.countDocuments()`
  - `Appointment.countDocuments({ status: 'pending' })`
  - `Appointment.countDocuments({ status: 'completed' })`
  - `Patient.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }])`
- **Caching**: Looked up via `getCache('dashboard_stats')`. On cache miss, queries database and caches for 60 seconds via `setCache('dashboard_stats', stats, 60)`.
- **Cache Invalidation**: Invalidated via `deleteCache('dashboard_stats')` whenever a patient is created, updated, or deleted.
- **Status**: **Fully Functional**.

---

### 2.3 Module C: Patient Management

#### Feature C.1: Paginated Patient Directory & Search
- **Description**: Lists hospital patients with pagination, search by patient name, and admission status filtering.
- **Access**: Admin and Doctor.
- **Frontend Implementation**: `frontend/src/pages/Patients.jsx`. Uses `Pagination.jsx`, debounced/submit search inputs, and admission status dropdown.
- **Backend Implementation**: `backend/controllers/patientController.js` (`getPatients`).
  - Supports query parameters: `?page=1&limit=8&name=<query>&isAdmitted=true|false`.
  - Searches name via regex: `query.name = { $regex: name, $options: 'i' }`.
  - Populates `assignedDoctor` with name and specialization.
- **Endpoint**: `GET /api/patients`.
- **Status**: **Fully Functional**.

#### Feature C.2: Patient Creation
- **Description**: Creates a new patient clinical record.
- **Access**: Admin and Doctor.
- **Frontend Implementation**: `frontend/src/pages/PatientForm.jsx`. Form captures name, age, gender, contact, blood group, address, medical history tags, and assigned doctor selector.
- **Backend Implementation**: `backend/controllers/patientController.js` (`createPatient`). Validates inputs, creates document in `Patient` collection, and invalidates Redis cache.
- **Endpoint**: `POST /api/patients`.
- **Validation**:
  - `name`: Non-empty, minimum 2 characters.
  - `age`: Integer between 0 and 150.
  - `gender`: Enum (`Male`, `Female`, `Other`).
  - `contact`: 10-digit number (`/^\d{10}$/`).
- **Status**: **Fully Functional**.

#### Feature C.3: Patient Detail View
- **Description**: Displays complete patient dossier including demographic details, age category virtual, assigned doctor, and medical history.
- **Access**: Admin and Doctor.
- **Frontend Implementation**: `frontend/src/pages/PatientDetail.jsx`.
- **Backend Implementation**: `backend/controllers/patientController.js` (`getPatientById`).
- **Endpoint**: `GET /api/patients/:id`.
- **Status**: **Fully Functional**.

#### Feature C.4: Patient Update
- **Description**: Updates demographic or clinical details of an existing patient.
- **Access**: Admin and Doctor.
- **Frontend Implementation**: `frontend/src/pages/PatientForm.jsx` (mode: edit).
- **Backend Implementation**: `backend/controllers/patientController.js` (`updatePatient`). Executes `Patient.findByIdAndUpdate(..., { runValidators: true })`.
- **Endpoint**: `PUT /api/patients/:id`.
- **Status**: **Fully Functional**.

#### Feature C.5: Patient Deletion
- **Description**: Permanently removes a patient record.
- **Access**: **Admin Only**.
- **Frontend Implementation**: `frontend/src/pages/Patients.jsx` (`handleDelete` with browser confirmation prompt).
- **Backend Implementation**: `backend/controllers/patientController.js` (`deletePatient`). Protected by `authorize('admin')`. Triggers Mongoose `findOneAndDelete` post hook.
- **Endpoint**: `DELETE /api/patients/:id`.
- **Status**: **Fully Functional**.

---

### 2.4 Module D: Doctor Directory & Management

#### Feature D.1: Doctor Directory
- **Description**: Shows all registered doctors, specializations, contacts, emails, experience, and availability.
- **Access**: All authenticated users can view; only Admins can manage.
- **Frontend Implementation**: `frontend/src/pages/Doctors.jsx` (guarded by `ProtectedRoute adminOnly`).
- **Backend Implementation**: `backend/controllers/doctorController.js` (`getDoctors`).
- **Endpoint**: `GET /api/doctors`.
- **Status**: **Fully Functional**.

#### Feature D.2: Add Doctor
- **Description**: Admin creates a new physician profile.
- **Access**: **Admin Only**.
- **Frontend Implementation**: Form in `frontend/src/pages/Doctors.jsx`.
- **Backend Implementation**: `backend/controllers/doctorController.js` (`createDoctor`).
- **Endpoint**: `POST /api/doctors`.
- **Validation**:
  - `name`: Non-empty.
  - `specialization`: Non-empty.
  - `contact`: 10-digit regex.
  - `email`: Valid email format, unique in collection.
- **Status**: **Fully Functional**.

#### Feature D.3: Edit Doctor
- **Description**: Admin updates physician information.
- **Access**: **Admin Only**.
- **Backend Implementation**: `backend/controllers/doctorController.js` (`updateDoctor`).
- **Endpoint**: `PUT /api/doctors/:id`.
- **Status**: **Fully Functional**.

#### Feature D.4: Delete Doctor
- **Description**: Admin removes a physician record.
- **Access**: **Admin Only**.
- **Backend Implementation**: `backend/controllers/doctorController.js` (`deleteDoctor`).
- **Endpoint**: `DELETE /api/doctors/:id`.
- **Status**: **Fully Functional**.

---

### 2.5 Module E: Clinical Appointments

#### Feature E.1: List Appointments
- **Description**: Lists scheduled appointments with status filter (`all`, `pending`, `confirmed`, `completed`, `cancelled`) and pagination.
- **Access**:
  - Admin/Doctor: Sees all appointments.
  - Patient: Automatically scoped to their linked patient record.
- **Frontend Implementation**: `frontend/src/pages/Appointments.jsx`.
- **Backend Implementation**: `backend/controllers/appointmentController.js` (`getAppointments`).
- **Endpoint**: `GET /api/appointments`.
- **Status**: **Fully Functional**.

#### Feature E.2: Book Appointment
- **Description**: Schedules a new appointment between a patient and a doctor.
- **Access**: Admin and Doctor only.
- **Frontend Implementation**: Modal/form in `frontend/src/pages/Appointments.jsx` with patient and doctor selectors and ISO datetime input.
- **Backend Implementation**: `backend/controllers/appointmentController.js` (`createAppointment`).
- **Endpoint**: `POST /api/appointments`.
- **Validation**: Patient ID, Doctor ID, and valid ISO-8601 date are mandatory.
- **Status**: **Fully Functional**.

#### Feature E.3: Update Appointment Status
- **Description**: Modifies appointment status (e.g., mark as confirmed or completed).
- **Access**: Admin and Doctor.
- **Frontend Implementation**: Status select dropdown in `frontend/src/pages/Appointments.jsx`.
- **Backend Implementation**: `backend/controllers/appointmentController.js` (`updateAppointment`).
- **Endpoint**: `PUT /api/appointments/:id`.
- **Status**: **Fully Functional**.

#### Feature E.4: Cancel/Delete Appointment
- **Description**: Removes an appointment from the schedule.
- **Access**: Admin and Doctor.
- **Frontend Implementation**: Delete button in `frontend/src/pages/Appointments.jsx`.
- **Backend Implementation**: `backend/controllers/appointmentController.js` (`deleteAppointment`).
- **Endpoint**: `DELETE /api/appointments/:id`.
- **Status**: **Fully Functional**.

---

### 2.6 Module F: Medical Diagnostic Records & File Uploads

#### Feature F.1: List Records
- **Description**: Lists medical encounter records including diagnosis, doctor notes, and prescriptions.
- **Access**:
  - Admin/Doctor: Views all records or filters by `?patientId=`.
  - Patient: Scoped strictly to their own patient profile.
- **Frontend Implementation**: `frontend/src/pages/Records.jsx`.
- **Backend Implementation**: `backend/controllers/recordController.js` (`getRecords`).
- **Endpoint**: `GET /api/records`.
- **Status**: **Fully Functional**.

#### Feature F.2: Create Record with Report Upload
- **Description**: Creates a diagnostic record with prescription and clinical notes, allowing file attachment (PDF, PNG, JPG).
- **Access**: Admin and Doctor.
- **Frontend Implementation**: Form in `frontend/src/pages/Records.jsx`. Uses `FormData`, tracks upload progress via Axios `onUploadProgress`, and displays a progress bar.
- **Backend Implementation**: `backend/controllers/recordController.js` (`createRecord`) using `upload.single('reportFile')`. Saves original filename and hashed disk filename.
- **Endpoint**: `POST /api/records`.
- **Validation**:
  - `patient`: Required.
  - `doctor`: Required.
  - `diagnosis`: Required.
  - File: Max 5 MB, restricted to PDF and images.
- **Status**: **Fully Functional**.

#### Feature F.3: Download Medical Report
- **Description**: Serves the physical uploaded document from the server.
- **Access**: Protected (requires valid token).
- **Backend Implementation**: `backend/controllers/recordController.js` (`downloadFile`). Resolves file path in `uploads/` directory and streams via `res.download()`.
- **Endpoint**: `GET /api/records/download/:filename`.
- **Status**: **Fully Functional**.

#### Feature F.4: Delete Medical Record
- **Description**: Removes a diagnostic record.
- **Access**: Admin and Doctor.
- **Backend Implementation**: `backend/controllers/recordController.js` (`deleteRecord`).
- **Endpoint**: `DELETE /api/records/:id`.
- **Status**: **Fully Functional** (Note: Does not automatically delete the orphaned physical file from disk).

---

### 2.7 Module G: Patient Self-Service Portal

#### Feature G.1: Patient Dashboard View
- **Description**: Dedicated self-service overview for patient users.
- **Access**: Patient role.
- **Frontend Implementation**: `frontend/src/pages/PatientDashboard.jsx`.
  - Displays patient demographics, blood group, admission badge, and medical history badges.
  - Displays summary stat cards for scheduled appointments and medical records.
  - Displays table of personal appointments.
  - Displays table of recent diagnostic records.
- **Backend Interaction**:
  - Loads appointments via `GET /api/appointments` (scoped on backend to patient).
  - Loads records via `GET /api/records` (scoped on backend to patient).
  - Retrieves profile via `GET /api/patients` matching user ID.
- **Status**: **Fully Functional** (provided the `Patient.user` field has been linked).

