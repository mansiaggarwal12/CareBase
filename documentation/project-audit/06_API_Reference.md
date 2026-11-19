# 06. Complete API Reference

This document provides a comprehensive specification of every REST API endpoint exposed by the CareBase Express backend (`backend/server.js`).

---

## 1. Global API Conventions

- **Base URL**: `/api` (or `http://localhost:5000/api` in development).
- **Authentication**: Bearer Token in `Authorization` header (`Authorization: Bearer <JWT_TOKEN>`).
- **Response Format**: `application/json`.
- **Date Format**: ISO-8601 UTC strings (`YYYY-MM-DDTHH:mm:ss.sssZ`).
- **Standard Error Response**:
  ```json
  {
    "message": "Error description string"
  }
  ```

---

## 2. Authentication Endpoints (`/api/auth`)

### 2.1 Register User
- **Method**: `POST`
- **Path**: `/api/auth/register`
- **Authentication**: None (Public)
- **Role Requirement**: None
- **Request Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Dr. Sarah Connor",
    "email": "sarah@carebase.org",
    "password": "Password123",
    "role": "doctor"
  }
  ```
- **Validation**:
  - `name`: String, non-empty, trimmed.
  - `email`: Valid email format, unique in database.
  - `password`: String, minimum 6 characters.
  - `role`: Optional string (enum: `admin`, `doctor`, `patient`, defaults to `doctor`).
- **Success Response** (`201 Created`):
  ```json
  {
    "_id": "6724fa0e21a83b10b7cd8912",
    "name": "Dr. Sarah Connor",
    "email": "sarah@carebase.org",
    "role": "doctor",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Validation failure or duplicate email (`Email already registered`).

### 2.2 Login User
- **Method**: `POST`
- **Path**: `/api/auth/login`
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "email": "sarah@carebase.org",
    "password": "Password123"
  }
  ```
- **Success Response** (`200 OK`):
  ```json
  {
    "_id": "6724fa0e21a83b10b7cd8912",
    "name": "Dr. Sarah Connor",
    "email": "sarah@carebase.org",
    "role": "doctor",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Missing credentials.
  - `401 Unauthorized`: Invalid email or password.

### 2.3 Get Current User Profile
- **Method**: `GET`
- **Path**: `/api/auth/me`
- **Authentication**: Bearer Token
- **Success Response** (`200 OK`):
  ```json
  {
    "_id": "6724fa0e21a83b10b7cd8912",
    "name": "Dr. Sarah Connor",
    "email": "sarah@carebase.org",
    "role": "doctor",
    "createdAt": "2026-11-01T15:20:00.000Z",
    "updatedAt": "2026-11-01T15:20:00.000Z"
  }
  ```

---

## 3. Hospital Dashboard Endpoints (`/api/dashboard`)

### 3.1 Get Dashboard Statistics
- **Method**: `GET`
- **Path**: `/api/dashboard`
- **Authentication**: Bearer Token
- **Success Response** (`200 OK`):
  ```json
  {
    "totalPatients": 42,
    "admittedPatients": 11,
    "totalDoctors": 8,
    "totalAppointments": 24,
    "pendingAppointments": 5,
    "completedAppointments": 16,
    "genderDistribution": [
      { "_id": "Male", "count": 22 },
      { "_id": "Female", "count": 18 },
      { "_id": "Other", "count": 2 }
    ],
    "fromCache": false
  }
  ```

---

## 4. Patient Endpoints (`/api/patients`)

### 4.1 List Patients
- **Method**: `GET`
- **Path**: `/api/patients`
- **Authentication**: Bearer Token
- **Query Parameters**:
  - `page`: Number (default `1`).
  - `limit`: Number (default `10`).
  - `name`: String (case-insensitive regex search).
  - `isAdmitted`: Boolean string (`"true"` or `"false"`).
- **Success Response** (`200 OK`):
  ```json
  {
    "patients": [
      {
        "_id": "6724fb3e21a83b10b7cd8933",
        "name": "Rahul Verma",
        "age": 34,
        "gender": "Male",
        "contact": "9876543210",
        "address": "42 Civil Lines, New Delhi",
        "bloodGroup": "O+",
        "medicalHistory": ["Hypertension"],
        "assignedDoctor": {
          "_id": "6724faee21a83b10b7cd8920",
          "name": "Dr. Sarah Connor",
          "specialization": "Cardiology"
        },
        "isAdmitted": true,
        "createdAt": "2026-11-01T15:25:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pages": 1
  }
  ```

### 4.2 Get Patient By ID
- **Method**: `GET`
- **Path**: `/api/patients/:id`
- **Authentication**: Bearer Token
- **Success Response** (`200 OK`): Patient JSON document with populated `assignedDoctor`.
- **Error Responses**:
  - `400 Bad Request`: Invalid ObjectId format (`Invalid ID format`).
  - `404 Not Found`: Patient not found.

### 4.3 Create Patient
- **Method**: `POST`
- **Path**: `/api/patients`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Request Body**:
  ```json
  {
    "name": "Rahul Verma",
    "age": 34,
    "gender": "Male",
    "contact": "9876543210",
    "address": "42 Civil Lines, New Delhi",
    "bloodGroup": "O+",
    "medicalHistory": ["Hypertension"],
    "assignedDoctor": "6724faee21a83b10b7cd8920",
    "isAdmitted": true
  }
  ```
- **Success Response** (`201 Created`): Returns newly created patient document.

### 4.4 Update Patient
- **Method**: `PUT`
- **Path**: `/api/patients/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Success Response** (`200 OK`): Returns updated patient document.

### 4.5 Delete Patient
- **Method**: `DELETE`
- **Path**: `/api/patients/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: **`admin` only**
- **Success Response** (`200 OK`):
  ```json
  { "message": "Patient deleted successfully" }
  ```
- **Error Responses**:
  - `403 Forbidden`: If user role is `doctor` or `patient`.

---

## 5. Doctor Endpoints (`/api/doctors`)

### 5.1 List Doctors
- **Method**: `GET`
- **Path**: `/api/doctors`
- **Authentication**: Bearer Token
- **Query Parameters**:
  - `specialization`: String.
  - `available`: Boolean string (`"true"`).
- **Success Response** (`200 OK`): Array of Doctor documents.

### 5.2 Get Doctor By ID
- **Method**: `GET`
- **Path**: `/api/doctors/:id`
- **Authentication**: Bearer Token
- **Success Response** (`200 OK`): Doctor JSON document.

### 5.3 Create Doctor
- **Method**: `POST`
- **Path**: `/api/doctors`
- **Authentication**: Bearer Token
- **Role Requirement**: **`admin` only**
- **Request Body**:
  ```json
  {
    "name": "Dr. Sarah Connor",
    "specialization": "Cardiology",
    "contact": "9876543211",
    "email": "sarah@carebase.org",
    "experience": 8,
    "isAvailable": true
  }
  ```
- **Success Response** (`201 Created`): Doctor document.

### 5.4 Update Doctor
- **Method**: `PUT`
- **Path**: `/api/doctors/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: **`admin` only**

### 5.5 Delete Doctor
- **Method**: `DELETE`
- **Path**: `/api/doctors/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: **`admin` only**
- **Success Response** (`200 OK`):
  ```json
  { "message": "Doctor deleted successfully" }
  ```

---

## 6. Appointment Endpoints (`/api/appointments`)

### 6.1 List Appointments
- **Method**: `GET`
- **Path**: `/api/appointments`
- **Authentication**: Bearer Token
- **Role Behavior**:
  - `admin`/`doctor`: Receives all appointments.
  - `patient`: Automatically filtered to appointments matching the user's linked patient document.
- **Query Parameters**:
  - `status`: String (`"all"`, `"pending"`, `"confirmed"`, `"completed"`, `"cancelled"`).
  - `page`: Number (default `1`).
  - `limit`: Number (default `10`).
- **Success Response** (`200 OK`):
  ```json
  {
    "appointments": [
      {
        "_id": "6724fc0021a83b10b7cd8955",
        "patient": {
          "_id": "6724fb3e21a83b10b7cd8933",
          "name": "Rahul Verma",
          "age": 34,
          "gender": "Male"
        },
        "doctor": {
          "_id": "6724faee21a83b10b7cd8920",
          "name": "Dr. Sarah Connor",
          "specialization": "Cardiology"
        },
        "date": "2026-11-20T10:30:00.000Z",
        "reason": "Follow-up ECG check",
        "status": "confirmed",
        "notes": "Patient advised to fast for 4 hours prior"
      }
    ],
    "total": 1,
    "page": 1,
    "pages": 1
  }
  ```

### 6.2 Get Appointment By ID
- **Method**: `GET`
- **Path**: `/api/appointments/:id`
- **Authentication**: Bearer Token
- **Role Verification**: If `req.user.role === 'patient'`, verifies that the appointment belongs to the calling user; otherwise returns `403 Access denied`.

### 6.3 Create Appointment
- **Method**: `POST`
- **Path**: `/api/appointments`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Request Body**:
  ```json
  {
    "patient": "6724fb3e21a83b10b7cd8933",
    "doctor": "6724faee21a83b10b7cd8920",
    "date": "2026-11-20T10:30:00.000Z",
    "reason": "Follow-up ECG check",
    "notes": "Patient advised to fast for 4 hours prior"
  }
  ```
- **Success Response** (`201 Created`): Populated appointment document.

### 6.4 Update Appointment
- **Method**: `PUT`
- **Path**: `/api/appointments/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Request Body**: Any update fields (e.g. `{ "status": "completed", "notes": "ECG normal" }`).

### 6.5 Delete Appointment
- **Method**: `DELETE`
- **Path**: `/api/appointments/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Success Response** (`200 OK`):
  ```json
  { "message": "Appointment cancelled successfully" }
  ```

---

## 7. Medical Diagnostic Records Endpoints (`/api/records`)

### 7.1 List Medical Records
- **Method**: `GET`
- **Path**: `/api/records`
- **Authentication**: Bearer Token
- **Role Behavior**:
  - `admin`/`doctor`: Receives all records, or filters by `?patientId=<ID>`.
  - `patient`: Scoped strictly to the calling patient's records.
- **Success Response** (`200 OK`):
  ```json
  [
    {
      "_id": "6724fd1121a83b10b7cd8977",
      "patient": { "_id": "6724fb3e21a83b10b7cd8933", "name": "Rahul Verma", "age": 34 },
      "doctor": { "_id": "6724faee21a83b10b7cd8920", "name": "Dr. Sarah Connor", "specialization": "Cardiology" },
      "diagnosis": "Mild Stage 1 Hypertension",
      "prescription": "Amlodipine 5mg once daily",
      "notes": "Reduce dietary sodium",
      "reportFile": "1730475100000-ecg_report.pdf",
      "reportFileName": "ecg_report.pdf",
      "createdAt": "2026-11-01T15:40:00.000Z"
    }
  ]
  ```

### 7.2 Create Medical Record (With File Attachment)
- **Method**: `POST`
- **Path**: `/api/records`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `patient`: String (Patient ObjectId).
  - `doctor`: String (Doctor ObjectId).
  - `diagnosis`: String (Required).
  - `prescription`: String (Optional).
  - `notes`: String (Optional).
  - `reportFile`: File binary (PDF, JPEG, or PNG; maximum 5 MB).
- **Success Response** (`201 Created`): Populated medical record document.

### 7.3 Download Medical Report
- **Method**: `GET`
- **Path**: `/api/records/download/:filename`
- **Authentication**: Bearer Token
- **Success Response**: File attachment stream (`res.download`) with original headers.

### 7.4 Delete Medical Record
- **Method**: `DELETE`
- **Path**: `/api/records/:id`
- **Authentication**: Bearer Token
- **Role Requirement**: `admin` or `doctor`
- **Success Response** (`200 OK`):
  ```json
  { "message": "Medical record deleted successfully" }
  ```

---

## 8. Health Check Endpoint

### 8.1 Health Status
- **Method**: `GET`
- **Path**: `/api/health`
- **Authentication**: None (Public)
- **Success Response** (`200 OK`):
  ```json
  {
    "status": "ok",
    "message": "CareBase API is running"
  }
  ```

