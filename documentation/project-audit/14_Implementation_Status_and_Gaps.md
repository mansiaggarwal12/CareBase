# 14. Current Implementation Status and Gap Analysis

This document provides a factual assessment of what is fully functional, partially implemented, broken, or missing across **CareBase**.

---

## 1. Feature Status Classification

| Category | Description | Count |
| :--- | :--- | :---: |
| **Fully Implemented** | Both frontend and backend exist, are integrated, and perform verified end-to-end operations. | 18 |
| **Partially Implemented** | Significant portions work, but critical linkages, fields, or authorization guards are missing. | 4 |
| **Missing / Planned** | Features anticipated by a full healthcare system or referenced in docs but absent from code. | 7 |
| **Architectural / Security Gaps** | Inconsistencies, missing tests, or security concerns requiring developer remediation. | 6 |

---

## 2. Comprehensive Status Matrix

### 2.1 Fully Implemented Features
1. **JWT User Authentication**: Registration, login, password comparison, token issuance.
2. **Session Persistence**: Storing user tokens in `localStorage` and restoring on page refresh.
3. **Automated 401 Interception**: Global logout and redirection when tokens expire.
4. **Hospital Analytics Dashboard**: 6 metric cards, gender breakdown aggregation.
5. **Redis Metric Caching**: 60-second TTL caching with graceful fallback on Redis disconnect.
6. **Cache Invalidation**: Automatic invalidation of dashboard cache on patient write operations.
7. **Patient Listing & Pagination**: Server-side pagination with previous/next controls.
8. **Patient Search**: Name search via regular expression queries.
9. **Patient Filter**: Inpatient vs outpatient filtering via boolean query.
10. **Patient Creation & Edit**: Form with client/server validation and doctor assignment.
11. **Patient Deletion**: Restricted exclusively to users with `admin` role.
12. **Doctor Directory View**: Listing all physicians, specializations, contacts, and experience.
13. **Doctor CRUD**: Creation, editing, and deletion of doctors by Admins.
14. **Appointment Listing & Filter**: Pagination and status filtering.
15. **Appointment Scheduling**: Creating and updating appointments by Doctors and Admins.
16. **Medical Diagnostic Records**: Clinical notes, diagnoses, and prescriptions.
17. **File Upload System**: Multer disk storage for PDF and image reports up to 5 MB.
18. **File Download Endpoint**: Serving attached reports via `res.download()`.

---

### 2.2 Partially Implemented Features

#### 1. Patient-User Account Linkage
- **Files**: `backend/models/Patient.js`, `backend/controllers/authController.js`, `frontend/src/pages/Register.jsx`.
- **Evidence**: `Patient.js` has `user: { type: ObjectId, ref: 'User' }`. However, when a patient registers via `/register`, only a `User` record is created. No corresponding `Patient` record is created, nor is demographic data (age, gender, contact) captured during registration.
- **Impact**: Self-registered patients see a blank dashboard with a warning message until an administrator or doctor manually creates a patient record and links the user ID in the database.

#### 2. Doctor-User Account Linkage
- **Files**: `backend/models/Doctor.js`, `backend/controllers/doctorController.js`.
- **Evidence**: `Doctor.js` defines `user: { type: ObjectId, ref: 'User' }`. However, the doctor creation form in `frontend/src/pages/Doctors.jsx` and the backend controller `createDoctor` never accept or assign a `user` ObjectId. Doctor profiles remain detached from doctor login accounts.

#### 3. BOLA / IDOR on Individual Records and Patients
- **Files**: `backend/controllers/patientController.js` (`getPatientById`), `backend/controllers/recordController.js` (`getRecordById`).
- **Evidence**: While list endpoints scope records by `req.user.role === 'patient'`, the single retrieval endpoints do not verify ownership. Any authenticated user can inspect any patient or medical record if they know the MongoDB ObjectId.

#### 4. Patient Appointment Self-Booking
- **Files**: `backend/routes/appointmentRoutes.js`.
- **Evidence**: `POST /api/appointments` is guarded by `authorize('admin', 'doctor')`. Patients can view their appointments on their dashboard, but cannot schedule or request appointments themselves.

---

### 2.3 Features Present in Frontend But Lacking Backend Enforcement

1. **Patient Navigation Restrictions**:
   - The frontend hides the "Patients" and "Add Patient" links from patients in `Sidebar.jsx`.
   - However, on the backend, `GET /api/patients` and `GET /api/patients/:id` only require `protect`. An authenticated patient user can directly invoke `GET /api/patients` and retrieve the list of all hospital patients.

---

### 2.4 Missing Features Common in Healthcare Systems

1. **Role Registration Safeguards**: Public registration allows any visitor to create an `admin` account.
2. **Automated Test Suites**: Zero unit, integration, or frontend tests.
3. **Orphaned File Deletion**: When a medical record is deleted via `DELETE /api/records/:id`, the record document is deleted from MongoDB, but the physical file remains in `backend/uploads/`.
4. **Prescription Management as an Independent Entity**: Prescriptions are stored only as a raw text string on `MedicalRecord` rather than a structured entity with dosage, frequency, and duration.
5. **Billing and Invoicing**: No billing, payment processing, or insurance tracking.
6. **Audit Logs for Patient Privacy**: No HIPAA/compliance-oriented audit log tracking which doctor accessed which patient's medical records.

