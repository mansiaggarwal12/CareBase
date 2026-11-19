# 15. Feature Dependency Map

This document maps the architectural and operational dependencies between modules in **CareBase**, identifying which components are impacted when modifying or extending existing features.

---

## 1. High-Level Dependency Graph

```
                                  +---------------------+
                                  |    Authentication   |
                                  |  (User & JWT Tokens)|
                                  +----------+----------+
                                             |
                   +-------------------------+-------------------------+
                   |                                                   |
                   v                                                   v
         +--------------------+                             +--------------------+
         |  Role-Based Access |                             |  Dashboard Metrics |
         |   Control (RBAC)   |                             |    (Aggregations)  |
         +---------+----------+                             +----------+---------+
                   |                                                   ^
        +----------+----------+                                        | (Cache
        |                     |                                        | Invalidation)
        v                     v                                        |
+---------------+     +---------------+                                |
|    Doctor     |     |    Patient    +--------------------------------+
|  Management   |     |  Management   |
+-------+-------+     +-------+-------+
        |                     |
        +----------+----------+
                   |
        +----------+----------+
        |                     |
        v                     v
+---------------+     +---------------+
|  Appointment  |     |    Medical    |
|  Scheduling   |     |    Records    |
+---------------+     +-------+-------+
                              |
                              v
                      +---------------+
                      |  File Storage |
                      |    (Multer)   |
                      +---------------+
```

---

## 2. Detailed Module Dependency Analysis

### 2.1 Authentication & RBAC Dependencies
- **Core Files**: `backend/models/User.js`, `backend/controllers/authController.js`, `backend/middleware/authMiddleware.js`, `frontend/src/context/AuthContext.jsx`.
- **Downstream Dependents**:
  - **Every API Route**: All endpoints except `/api/auth/register`, `/api/auth/login`, and `/api/health` depend directly on `protect`.
  - **All Write Endpoints**: Patient creation, doctor management, appointment creation, and record management depend on `authorize()`.
  - **Client Routing**: All pages inside `<AppRoutes>` depend on `ProtectedRoute` and `AuthContext`.
- **Impact of Changes**: Any change to token format, expiration, payload structure, or role naming requires corresponding updates across both `authMiddleware.js` and `AuthContext.jsx`.

---

### 2.2 Patient Management Dependencies
- **Core Files**: `backend/models/Patient.js`, `backend/controllers/patientController.js`, `backend/routes/patientRoutes.js`, `frontend/src/pages/Patients.jsx`, `PatientForm.jsx`, `PatientDetail.jsx`.
- **Upstream Dependencies**:
  - `Doctor` model: `Patient.assignedDoctor` references `Doctor._id`.
  - `User` model: `Patient.user` references `User._id`.
- **Downstream Dependents**:
  - **Dashboard**: `dashboardController.js` queries `Patient` for total counts, inpatient counts, and gender aggregations.
  - **Appointments**: `Appointment.patient` requires a valid `Patient` ObjectId.
  - **Medical Records**: `MedicalRecord.patient` requires a valid `Patient` ObjectId.
  - **Redis Cache**: Patient creation, update, and deletion trigger `deleteCache('dashboard_stats')`.
- **Impact of Changes**: Modifying fields on `Patient` impacts demographic displays in `Appointments.jsx`, `Records.jsx`, `PatientDashboard.jsx`, and `Dashboard.jsx`.

---

### 2.3 Doctor Management Dependencies
- **Core Files**: `backend/models/Doctor.js`, `backend/controllers/doctorController.js`, `backend/routes/doctorRoutes.js`, `frontend/src/pages/Doctors.jsx`.
- **Downstream Dependents**:
  - **Patient Assignment**: `PatientForm.jsx` queries `/api/doctors` to populate the "Assigned Doctor" dropdown.
  - **Appointment Scheduling**: `Appointments.jsx` queries `/api/doctors` to populate the doctor selector.
  - **Medical Records**: `Records.jsx` queries `/api/doctors` to assign doctors to diagnostic records.
  - **Dashboard Metrics**: `Doctor.countDocuments()` calculates total doctor headcount.
- **Impact of Changes**: Deleting a doctor can result in broken populated references in existing patients, appointments, and medical records.

---

### 2.4 Appointment Scheduling Dependencies
- **Core Files**: `backend/models/Appointment.js`, `backend/controllers/appointmentController.js`, `backend/routes/appointmentRoutes.js`, `frontend/src/pages/Appointments.jsx`.
- **Upstream Dependencies**:
  - Depends on valid `Patient` and `Doctor` ObjectIds.
  - Depends on `authMiddleware.protect` to resolve calling user role for patient-scoped filtering.
- **Downstream Dependents**:
  - **Dashboard**: `Appointment.countDocuments()` calculates total, pending, and completed appointment statistics.
  - **Patient Portal**: `PatientDashboard.jsx` displays appointments associated with the logged-in patient.

---

### 2.5 Medical Records & Multer Upload Dependencies
- **Core Files**: `backend/models/MedicalRecord.js`, `backend/controllers/recordController.js`, `backend/middleware/uploadMiddleware.js`, `backend/routes/recordRoutes.js`, `frontend/src/pages/Records.jsx`.
- **Upstream Dependencies**:
  - Depends on valid `Patient` and `Doctor` ObjectIds.
  - Depends on local filesystem permissions in `backend/uploads/`.
- **Downstream Dependents**:
  - **Patient Portal**: `PatientDashboard.jsx` displays recent diagnostic records and download links for the logged-in patient.
- **Impact of Changes**: Modifying upload paths or storage backends (e.g., migrating from local disk to AWS S3) requires updating `uploadMiddleware.js`, `recordController.js` (`createRecord`, `downloadFile`), and static file serving in `server.js`.

