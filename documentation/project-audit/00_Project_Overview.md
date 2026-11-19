# 00. Project Overview: CareBase

## 1. Executive Summary
**CareBase** is a full-stack, role-based Patient Record and Healthcare Management web application. Developed as an academic / clinical information system project for a 5th-semester Bachelor of Engineering (BE) curriculum, CareBase provides end-to-end management for outpatient/inpatient admissions, doctor directories, clinical appointments, and medical diagnostic records with file attachment capabilities.

The system connects a modern single-page frontend (React 18 / Vite / React Router v7) with a centralized RESTful API backend (Node.js / Express 5 / MongoDB Mongoose ODM), featuring optional Redis caching, Winston/Morgan logging, Multer file upload storage, and role-based access control (RBAC).

---

## 2. Primary Objective and Problem Statement

### 2.1 The Problem It Attempts to Solve
Traditional and smaller healthcare facilities often rely on fragmented paper files, isolated desktop spreadsheets, or cumbersome administrative systems. This results in:
1. **Inefficient Patient Tracking**: Difficulty distinguishing admitted inpatients from outpatients.
2. **Scattered Clinical Records**: Diagnostic notes, physician prescriptions, and laboratory reports (PDFs/scans) stored in detached physical folders or disparate drives.
3. **Lack of Self-Service Patient Portals**: Patients cannot independently inspect their scheduled consultations or historical medical summaries.
4. **Administrative Bottlenecks**: Clinic staff manually coordinate scheduling without centralized role segregation between system administrators, attending physicians, and patients.

### 2.2 Primary Objectives of CareBase
- Provide a unified, centralized medical information system supporting CRUD workflows for patients, doctors, appointments, and diagnostic records.
- Implement strict three-tier role-based access control (Admin, Doctor, Patient) at both the API routing layer and the frontend user interface.
- Provide a dedicated, self-service dashboard for patients that isolates their clinical records, upcoming appointments, and personal health metrics.
- Support physical laboratory report uploads (PDF and image documents up to 5 MB) associated with diagnosis logs.
- Deliver real-time hospital administrative metrics (inpatient counts, gender ratios, doctor allocations) backed by Redis in-memory caching to minimize database query latency.

---

## 3. Intended Users and Their Roles

The system recognizes three explicit roles defined in the database model `User` (`role` enum: `admin`, `doctor`, `patient`):

| User Role | Intended Persona | Primary Purpose in CareBase |
| :--- | :--- | :--- |
| **Admin** | Hospital / Clinic Administrator | Manages doctor rosters, oversees all patient admissions, views hospital-wide analytics, deletes records/patients when required. |
| **Doctor** | Attending Physician / Clinician | Adds and updates patient profiles, schedules and updates clinical appointments, records diagnoses, prescriptions, and uploads medical reports. |
| **Patient** | Hospital Patient / Clinic Client | Self-registers, views personal medical history, inspects upcoming and completed appointments, reviews diagnostic records and downloads attached lab files. |

---

## 4. Current Functional Scope: What Users Can Actually Accomplish

Based on the verified codebase audit, here is what users can currently execute in CareBase:

### What Works End-to-End Today:
1. **User Authentication**:
   - Register account as `doctor`, `admin`, or `patient` with bcrypt password hashing (10 rounds).
   - Sign in via email and password to receive a signed JSON Web Token (JWT with 7-day expiration).
   - Automatic session persistence via browser `localStorage` (`carebase_token` and `carebase_user`).
   - Global 401 response interception that clears storage and redirects to `/login`.
2. **Administrative & Clinical Dashboard**:
   - Aggregate statistics: Total Patients, Inpatients Admitted, Total Doctors, Total Appointments, Pending Appointments, Completed Appointments.
   - Patient gender breakdown aggregation (`$group` via MongoDB).
   - In-memory Redis caching (`dashboard_stats` TTL 60 seconds) with visual frontend indicator when served from cache.
3. **Patient Management (Admin & Doctor)**:
   - Paginated patient listing with text search by name and filtering by admission status (`isAdmitted: true/false`).
   - Create new patient profiles with age, gender, contact number, blood group, address, medical history tags, and assigned doctor.
   - View detailed individual patient dossiers with contact details and associated doctor.
   - Edit patient clinical details.
   - Delete patient records (strictly restricted to `admin` role on backend).
4. **Doctor Directory (Admin & Doctor)**:
   - Doctors and Admins can view the full doctor roster (name, specialization, email, phone, experience years, availability flag).
   - Admins can create new doctor profiles, edit details, or remove doctors.
5. **Appointment Management**:
   - Admins and Doctors can create appointments for any patient with any doctor, set status (`pending`, `confirmed`, `completed`, `cancelled`), and filter by status with pagination.
   - Patients can view their own scheduled and past appointments.
   - Status updates and appointment cancellations.
6. **Medical Diagnostic Records & Reports**:
   - Create clinical encounters with diagnosis, prescription, clinical notes, and optional file attachments (PDF, PNG, JPG).
   - Static file serving via `/uploads` and secure file download endpoint `/api/records/download/:filename`.
   - Role-scoped retrieval: Patients can only retrieve records matching their own patient record.

---

## 5. Overall System Architecture

CareBase is architected as a decoupled, client-server web application:

```
                  +-------------------------------------------------------+
                  |                 Client Web Browser                    |
                  |  React 18 SPA (Vite, React Router v7, React-Bootstrap)|
                  +---------------------------+---------------------------+
                                              |
                                   HTTP / REST (JSON)
                                   Axios + Bearer JWT
                                              |
                                              v
                  +-------------------------------------------------------+
                  |               Node.js / Express 5 API                 |
                  |  - Middleware: CORS, Morgan, Winston, Multer          |
                  |  - Auth: JWT Verification + Role Authorization        |
                  |  - Validation: Express-Validator                     |
                  +--------------+--------------------------+-------------+
                                 |                          |
                     Mongoose ODM|                          |ioredis Client
                                 v                          v
                  +--------------------------+   +------------------------+
                  |      MongoDB Atlas       |   |      Redis Cache       |
                  |   (Collections: users,   |   |   (Keys: dashboard_    |
                  |    patients, doctors,    |   |    stats, TTL: 60s)    |
                  |    appointments, records)|   +------------------------+
                  +--------------------------+
                                 |
                         Local Disk Storage
                       (backend/uploads folder)
```

- **Frontend**: Single-Page Application (SPA) created with Vite, React 18, React Router v7, Bootstrap 5 / React-Bootstrap, and Axios.
- **Backend**: RESTful API service built on Express 5 running on Node.js 20+.
- **Database**: Document database (MongoDB) managed through Mongoose 9 ODM schemas with indexing, virtual getters, and lifecycle hooks.
- **Cache**: In-memory key-value store (Redis via `ioredis`) with fail-safe lazy connection handling.
- **File Storage**: Local filesystem storage configured via Multer disk storage in `backend/uploads/`.
- **Containerization & CI**: Multi-stage `Dockerfile` definitions for backend and frontend with `docker-compose.yml` and GitHub Actions workflow (`.github/workflows/ci.yml`).

---

## 6. Current Implementation Status Summary

| Area | Status | Verified Reality |
| :--- | :--- | :--- |
| **Authentication & RBAC** | **Functional** | JWT issuance and verification work. Backend enforces `protect` and `authorize` middleware. Registration allows self-selecting `admin`, which is an administrative risk. |
| **Patient Management** | **Functional** | Complete CRUD, pagination, text search, admission filtering, and demographic virtual calculations implemented. |
| **Doctor Management** | **Functional** | Read operations open to all authenticated roles; Create/Update/Delete strictly restricted to `admin`. |
| **Appointment System** | **Functional** | Creation, listing, pagination, status filtering, and updates functional. Patients cannot self-book; only Doctors/Admins book appointments. |
| **Medical Records & Uploads**| **Functional** | File upload (PDF/images max 5MB), storage to disk, and download routes functional. Patients can download their own files. |
| **Dashboard & Redis** | **Functional** | Aggregate statistics and Redis caching implemented with graceful degradation if Redis is down. |
| **Automated Testing** | **Missing** | No unit, integration, or E2E tests exist in the codebase. CI only performs `node --check server.js` and `npm run build`. |
| **Doctor-User Linkage** | **Partial** | `Doctor.user` field exists in schema but is never populated by registration or doctor creation forms. |
| **Patient-User Linkage** | **Partial** | `Patient.user` field exists; Patient self-registration creates a user, but automatic Patient document creation is bypassed unless manually linked. |

