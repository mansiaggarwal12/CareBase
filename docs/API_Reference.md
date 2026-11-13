# CareBase – REST API Reference Manual

**CareBase: Patient Record and Healthcare Management System**  
**Course:** Back End Engineering-II (CS302 / BE-II)  
**Base URL (Local Development):** `http://localhost:5000/api`  
**Authentication Scheme:** Bearer Token via HTTP `Authorization` Header  
**Data Exchange Format:** `application/json` (except Multipart file uploads)

---

## 1. Overview & Authentication Conventions

All endpoints in CareBase (except `/api/health`, `/api/auth/register`, and `/api/auth/login`) are protected and require a JSON Web Token (JWT) provided in the request headers:

```http
Authorization: Bearer <your_jwt_token_here>
```

### Standard HTTP Status Codes

| Status Code | Description | Scenario in CareBase |
|---|---|---|
| `200 OK` | Request succeeded | Standard successful retrieval (`GET`) or modification (`PUT`) |
| `201 Created` | Resource created | Successful registration (`POST /api/auth/register`) or entity creation |
| `400 Bad Request` | Validation failure or malformed payload | `express-validator` failed, duplicate email/contact, invalid ObjectId format |
| `401 Unauthorized` | Missing, expired, or invalid JWT | Header omitted, signature mismatch, token expired |
| `403 Forbidden` | Insufficient role permissions or ownership violation | Non-admin attempting doctor edits / patient deletion; patient attempting clinical creation or accessing another patient's records |
| `404 Not Found` | Resource does not exist | Invalid ID supplied or non-existent route |
| `500 Internal Server Error` | Unhandled server exception | Database down, filesystem error, unexpected exception |

---

## 2. API Endpoints by Module

### 2.1 Authentication Module (`/api/auth`)

#### 1. Register User
- **Method:** `POST`
- **Route:** `/api/auth/register`
- **Access:** Public
- **Description:** Creates a new user account (Doctor, Administrator, or Patient) and returns an authentication token.
- **Request Headers:**
  - `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Dr. Aarav Patel",
    "email": "aarav.patel@carebase.local",
    "password": "Password@123",
    "role": "doctor"
  }
  ```
  *(Role can be `"admin"`, `"doctor"`, or `"patient"`. Defaults to `"doctor"` if omitted).*
- **Validation Rules:**
  - `name`: String, non-empty, minimum 2 characters.
  - `email`: Valid email format, unique across users.
  - `password`: String, minimum 6 characters.
  - `role`: Optional string; enum: `['admin', 'doctor', 'patient']`.
- **Success Response (`201 Created`):**
  ```json
  {
    "_id": "6724a1b0c9e77b1e4c9f1001",
    "name": "Dr. Aarav Patel",
    "email": "aarav.patel@carebase.local",
    "role": "doctor",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure:
    ```json
    { "message": "Valid email is required" }
    ```
  - `400 Bad Request` – Duplicate registration:
    ```json
    { "message": "Email already registered" }
    ```

#### 2. Login User
- **Method:** `POST`
- **Route:** `/api/auth/login`
- **Access:** Public
- **Description:** Verifies user credentials using `bcryptjs` and issues a 7-day signed JWT.
- **Request Body:**
  ```json
  {
    "email": "aarav.patel@carebase.local",
    "password": "Password@123"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "_id": "6724a1b0c9e77b1e4c9f1001",
    "name": "Dr. Aarav Patel",
    "email": "aarav.patel@carebase.local",
    "role": "doctor",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Error Responses:**
  - `401 Unauthorized` – Incorrect credentials:
    ```json
    { "message": "Invalid email or password" }
    ```

#### 3. Get Current User Profile
- **Method:** `GET`
- **Route:** `/api/auth/me`
- **Access:** Protected (Any valid logged-in user)
- **Description:** Fetches current user profile from token payload without exposing password hash.
- **Headers:** `Authorization: Bearer <token>`
- **Success Response (`200 OK`):**
  ```json
  {
    "_id": "6724a1b0c9e77b1e4c9f1001",
    "name": "Dr. Aarav Patel",
    "email": "aarav.patel@carebase.local",
    "role": "doctor"
  }
  ```

---

### 2.2 Patient Management Module (`/api/patients`)

#### 1. List Patients (Search, Filter, Paginate)
- **Method:** `GET`
- **Route:** `/api/patients`
- **Access:** Protected (`protect` middleware – all authenticated roles)
- **Ownership & Scoping:**
  - **Admin & Doctor:** Returns paginated list of all matching patients across the hospital.
  - **Patient:** Automatically scoped to the authenticated patient's own linked clinical record (`{ user: req.user._id }`). The `name`, `isAdmitted`, and pagination query parameters are bypassed for patients to enforce data privacy.
- **Query Parameters (Admin & Doctor):**
  - `name` *(optional)*: Case-insensitive regex substring search.
  - `isAdmitted` *(optional)*: Boolean string (`"true"` or `"false"`).
  - `page` *(optional)*: Page number, default `1`.
  - `limit` *(optional)*: Items per page, default `10`.
- **Example Request:**
  `GET /api/patients?name=Sharma&isAdmitted=true&page=1&limit=5`
- **Success Response (`200 OK` for Doctor / Admin):**
  ```json
  {
    "patients": [
      {
        "_id": "6724a2c0c9e77b1e4c9f1005",
        "name": "Rajesh Sharma",
        "age": 46,
        "gender": "Male",
        "contact": "9876543210",
        "address": "Flat 302, Green Avenue, Mumbai",
        "bloodGroup": "B+",
        "medicalHistory": ["Hypertension", "Type 2 Diabetes"],
        "assignedDoctor": {
          "_id": "6724a1b0c9e77b1e4c9f1001",
          "name": "Dr. Aarav Patel",
          "specialization": "Cardiology"
        },
        "isAdmitted": true,
        "user": "6724a1b0c9e77b1e4c9f1099",
        "createdAt": "2026-11-01T08:30:00.000Z",
        "updatedAt": "2026-11-01T08:30:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pages": 1
  }
  ```
- **Success Response (`200 OK` for Patient role):**
  Returns an array containing only the caller's linked patient record (or an empty array `[]` if the patient user account has not yet been linked to a clinical profile by hospital staff).

#### 2. Get Patient by ID
- **Method:** `GET`
- **Route:** `/api/patients/:id`
- **Access:** Protected (`protect` middleware)
- **Path Parameter:** `id` – MongoDB ObjectId of the patient.
- **Ownership & Access Control:**
  - **Admin & Doctor:** Full read access to any patient profile.
  - **Patient:** Access is strictly allowed only if `patient.user` matches the caller's `req.user._id`. If a patient attempts to access another patient's document ID, the server rejects the request with HTTP `403 Forbidden`.
- **Success Response (`200 OK`):**
  ```json
  {
    "_id": "6724a2c0c9e77b1e4c9f1005",
    "name": "Rajesh Sharma",
    "age": 46,
    "gender": "Male",
    "contact": "9876543210",
    "address": "Flat 302, Green Avenue, Mumbai",
    "bloodGroup": "B+",
    "medicalHistory": ["Hypertension", "Type 2 Diabetes"],
    "assignedDoctor": {
      "_id": "6724a1b0c9e77b1e4c9f1001",
      "name": "Dr. Aarav Patel",
      "specialization": "Cardiology",
      "contact": "9123456780",
      "email": "aarav.patel@carebase.local"
    },
    "isAdmitted": true,
    "user": "6724a1b0c9e77b1e4c9f1099",
    "createdAt": "2026-11-01T08:30:00.000Z",
    "updatedAt": "2026-11-01T08:30:00.000Z"
  }
  ```
- **Error Responses:**
  - `403 Forbidden` – Cross-patient access violation:
    ```json
    { "message": "Access denied" }
    ```
  - `404 Not Found`: `{ "message": "Patient not found" }`
  - `400 Bad Request`: `{ "message": "Invalid ID format" }`

#### 3. Create Patient
- **Method:** `POST`
- **Route:** `/api/patients`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Request Body:**
  ```json
  {
    "name": "Sunita Verma",
    "age": 34,
    "gender": "Female",
    "contact": "9811223344",
    "address": "Sector 14, Gurgaon",
    "bloodGroup": "O+",
    "medicalHistory": ["Asthma"],
    "assignedDoctor": "6724a1b0c9e77b1e4c9f1001",
    "isAdmitted": false,
    "user": "6724a1b0c9e77b1e4c9f1099"
  }
  ```
- **Validation Rules:**
  - `name`: Required, string, min 2 chars.
  - `age`: Required, integer between 0 and 150.
  - `gender`: Required, one of `["Male", "Female", "Other"]`.
  - `contact`: Required, exact 10 digits (`/^\d{10}$/`).
  - `user`: Optional MongoDB ObjectId referencing a registered `User` document.
- **Success Response (`201 Created`):** Returns newly created patient object.
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 4. Update Patient
- **Method:** `PUT`
- **Route:** `/api/patients/:id`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Request Body:** Any valid patient fields to update (demographics, assigned doctor, admission status, or linking `user`).
- **Success Response (`200 OK`):** Returns updated patient object with populated doctor.
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 5. Delete Patient
- **Method:** `DELETE`
- **Route:** `/api/patients/:id`
- **Access:** Protected (Admin only – enforced via `authorize('admin')`)
- **Success Response (`200 OK`):**
  ```json
  { "message": "Patient deleted successfully" }
  ```
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'doctor' is not authorized for this action" }
  ```

---

### 2.3 Doctor Management Module (`/api/doctors`)

#### 1. List All Doctors
- **Method:** `GET`
- **Route:** `/api/doctors`
- **Access:** Protected (doctor, admin)
- **Description:** Returns all registered doctors sorted alphabetically by name.
- **Success Response (`200 OK`):**
  ```json
  [
    {
      "_id": "6724a1b0c9e77b1e4c9f1001",
      "name": "Dr. Aarav Patel",
      "specialization": "Cardiology",
      "contact": "9123456780",
      "email": "aarav.patel@carebase.local",
      "experience": 12,
      "isAvailable": true,
      "createdAt": "2026-11-01T08:00:00.000Z",
      "updatedAt": "2026-11-01T08:00:00.000Z"
    }
  ]
  ```

#### 2. Get Doctor by ID
- **Method:** `GET`
- **Route:** `/api/doctors/:id`
- **Access:** Protected (doctor, admin)
- **Success Response (`200 OK`):** Returns doctor document.

#### 3. Create Doctor Record
- **Method:** `POST`
- **Route:** `/api/doctors`
- **Access:** Protected (Admin only – `authorize('admin')`)
- **Request Body:**
  ```json
  {
    "name": "Dr. Neha Kulkarni",
    "specialization": "Neurology",
    "contact": "9876512340",
    "email": "neha.kulkarni@carebase.local",
    "experience": 8,
    "isAvailable": true
  }
  ```
- **Validation Rules:**
  - `name`: Required string.
  - `specialization`: Required string.
  - `contact`: Required 10-digit number.
  - `email`: Required valid email, unique.
- **Success Response (`201 Created`):** Returns created doctor document.

#### 4. Update Doctor Record
- **Method:** `PUT`
- **Route:** `/api/doctors/:id`
- **Access:** Protected (Admin only)
- **Success Response (`200 OK`):** Returns modified doctor document.

#### 5. Delete Doctor Record
- **Method:** `DELETE`
- **Route:** `/api/doctors/:id`
- **Access:** Protected (Admin only)
- **Success Response (`200 OK`):**
  ```json
  { "message": "Doctor deleted successfully" }
  ```

---

### 2.4 Appointment Management Module (`/api/appointments`)

#### 1. List Appointments (Filter & Paginate)
- **Method:** `GET`
- **Route:** `/api/appointments`
- **Access:** Protected (`protect` middleware)
- **Ownership & Scoping:**
  - **Admin & Doctor:** Returns paginated list of all appointments across the system.
  - **Patient:** Automatically filtered to only appointments associated with the caller's linked `Patient` document (`{ patient: myPatient._id }`). If no linked profile exists, returns `{ appointments: [], total: 0, page: 1, pages: 0 }`.
- **Query Parameters:**
  - `status`: `"pending"`, `"confirmed"`, `"completed"`, `"cancelled"`, or `"all"`.
  - `page`: Page index (default `1`).
  - `limit`: Items per page (default `10`).
- **Success Response (`200 OK`):**
  ```json
  {
    "appointments": [
      {
        "_id": "6724a3d0c9e77b1e4c9f1010",
        "patient": {
          "_id": "6724a2c0c9e77b1e4c9f1005",
          "name": "Rajesh Sharma",
          "age": 46,
          "gender": "Male"
        },
        "doctor": {
          "_id": "6724a1b0c9e77b1e4c9f1001",
          "name": "Dr. Aarav Patel",
          "specialization": "Cardiology"
        },
        "date": "2026-11-05T10:30:00.000Z",
        "reason": "Routine Cardiac Follow-up",
        "status": "confirmed",
        "notes": "Patient advised fasting lipid profile prior to visit.",
        "createdAt": "2026-11-01T09:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pages": 1
  }
  ```

#### 2. Get Appointment by ID
- **Method:** `GET`
- **Route:** `/api/appointments/:id`
- **Access:** Protected (`protect` middleware)
- **Ownership & Access Control:**
  - **Admin & Doctor:** Unrestricted access to any appointment.
  - **Patient:** The appointment's `patient` ID must match the caller's linked patient record ID. Otherwise, returns `403 Forbidden` (`{ "message": "Access denied" }`).
- **Success Response (`200 OK`):** Returns single appointment with populated patient and doctor contact fields.
- **Error Responses:**
  - `403 Forbidden`: `{ "message": "Access denied" }`
  - `404 Not Found`: `{ "message": "Appointment not found" }`

#### 3. Book New Appointment
- **Method:** `POST`
- **Route:** `/api/appointments`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Request Body:**
  ```json
  {
    "patient": "6724a2c0c9e77b1e4c9f1005",
    "doctor": "6724a1b0c9e77b1e4c9f1001",
    "date": "2026-11-05T10:30:00.000Z",
    "reason": "Routine Cardiac Follow-up",
    "status": "pending",
    "notes": "Follow up after ECG."
  }
  ```
- **Validation Rules:**
  - `patient`: Required ObjectId.
  - `doctor`: Required ObjectId.
  - `date`: Valid ISO8601 date string.
- **Success Response (`201 Created`):** Returns populated appointment document.
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 4. Update Appointment Status / Details
- **Method:** `PUT`
- **Route:** `/api/appointments/:id`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Request Body:** e.g., `{ "status": "completed", "notes": "Prescription issued." }`
- **Success Response (`200 OK`):** Returns updated appointment.
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 5. Cancel / Delete Appointment
- **Method:** `DELETE`
- **Route:** `/api/appointments/:id`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Success Response (`200 OK`):**
  ```json
  { "message": "Appointment cancelled successfully" }
  ```
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

---

### 2.5 Medical Records & File Upload Module (`/api/records`)

#### 1. List Medical Records
- **Method:** `GET`
- **Route:** `/api/records`
- **Access:** Protected (`protect` middleware)
- **Ownership & Scoping:**
  - **Admin & Doctor:** Can view all records or filter by optional `?patientId=` query parameter.
  - **Patient:** Restricted strictly to records where `patient = myPatient._id`. External `patientId` query parameter is ignored.
- **Query Parameters (Admin & Doctor):**
  - `patientId` *(optional)*: Filter records for a specific patient.
- **Success Response (`200 OK`):**
  ```json
  [
    {
      "_id": "6724a4f0c9e77b1e4c9f1020",
      "patient": {
        "_id": "6724a2c0c9e77b1e4c9f1005",
        "name": "Rajesh Sharma",
        "age": 46
      },
      "doctor": {
        "_id": "6724a1b0c9e77b1e4c9f1001",
        "name": "Dr. Aarav Patel",
        "specialization": "Cardiology"
      },
      "diagnosis": "Stage 1 Hypertension",
      "prescription": "Amlodipine 5mg OD, Telmisartan 40mg OD",
      "notes": "Follow-up BP readings in 2 weeks.",
      "reportFile": "1730456123456-ecg_report.pdf",
      "reportFileName": "ecg_report.pdf",
      "createdAt": "2026-11-01T09:15:00.000Z"
    }
  ]
  ```

#### 2. Get Record by ID
- **Method:** `GET`
- **Route:** `/api/records/:id`
- **Access:** Protected (`protect` middleware)
- **Success Response (`200 OK`):** Populated medical record details.

#### 3. Create Medical Record (with Optional File Attachment)
- **Method:** `POST`
- **Route:** `/api/records`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `patient` (text): MongoDB ObjectId of Patient (Required)
  - `doctor` (text): MongoDB ObjectId of Doctor (Required)
  - `diagnosis` (text): Diagnostic summary (Required)
  - `prescription` (text, optional): Medicine schedule
  - `notes` (text, optional): Clinical observations
  - `reportFile` (file, optional): PDF or Image (JPEG/PNG), Max size 5 MB.
- **Success Response (`201 Created`):**
  ```json
  {
    "_id": "6724a4f0c9e77b1e4c9f1020",
    "patient": { "_id": "6724a2c0c9e77b1e4c9f1005", "name": "Rajesh Sharma", "age": 46 },
    "doctor": { "_id": "6724a1b0c9e77b1e4c9f1001", "name": "Dr. Aarav Patel", "specialization": "Cardiology" },
    "diagnosis": "Stage 1 Hypertension",
    "prescription": "Amlodipine 5mg OD",
    "notes": "Salt-restricted diet advised.",
    "reportFile": "1730456123456-ecg_report.pdf",
    "reportFileName": "ecg_report.pdf",
    "createdAt": "2026-11-01T09:15:00.000Z"
  }
  ```
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 4. Update Medical Record
- **Method:** `PUT`
- **Route:** `/api/records/:id`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Content-Type:** `multipart/form-data` or `application/json`
- **Success Response (`200 OK`):** Updated medical record.
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 5. Delete Medical Record
- **Method:** `DELETE`
- **Route:** `/api/records/:id`
- **Access:** Protected (`admin`, `doctor` – enforced via `authorize('admin', 'doctor')`)
- **Success Response (`200 OK`):**
  ```json
  { "message": "Medical record deleted successfully" }
  ```
- **Error Response (`403 Forbidden`):**
  ```json
  { "message": "Role 'patient' is not authorized for this action" }
  ```

#### 6. Download / View Report File
- **Method:** `GET`
- **Route:** `/api/records/download/:filename`
- **Access:** Protected (`protect` middleware)
- **Path Parameter:** `filename` – The unique stored filename (e.g., `1730456123456-ecg_report.pdf`).
- **Response Headers:** `Content-Disposition: attachment; filename="ecg_report.pdf"`
- **Response Body:** Binary file stream.

---

### 2.6 Dashboard & Aggregation Analytics Module (`/api/dashboard`)

#### 1. Get Real-Time & Cached Healthcare Statistics
- **Method:** `GET`
- **Route:** `/api/dashboard`
- **Access:** Protected
- **Description:** Computes aggregated KPIs across patients, doctors, and appointments via MongoDB Aggregation Pipelines (`$group`, `$sum`, `$cond`). Results are cached in Redis for 60 seconds with cache-aside invalidation upon patient writes.
- **Success Response (`200 OK`):**
  ```json
  {
    "totalPatients": 18,
    "admittedPatients": 4,
    "totalDoctors": 6,
    "totalAppointments": 24,
    "pendingAppointments": 7,
    "confirmedAppointments": 12,
    "completedAppointments": 5,
    "genderDistribution": [
      { "_id": "Male", "count": 10 },
      { "_id": "Female", "count": 7 },
      { "_id": "Other", "count": 1 }
    ],
    "fromCache": false
  }
  ```
  *(When served from Redis on subsequent requests, `"fromCache": true` is included).*

---

### 2.7 System Diagnostics (`/api/health`)

#### 1. Server Health Check
- **Method:** `GET`
- **Route:** `/api/health`
- **Access:** Public
- **Success Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "message": "CareBase API is running"
  }
  ```

---

## 3. Postman Setup & Recommended Test Execution Sequence

To test the CareBase API smoothly without dependency conflicts, follow this order:

```
[1. Health Check] ──> [2. Register Admin] ──> [3. Login / Get JWT]
                                                      │
         ┌────────────────────────────────────────────┴─────────────────────────────┐
         ▼                                                                          ▼
[4. Create Doctor (Admin)]                                           [5. Register Doctor User]
         │                                                                          │
         ▼                                                                          ▼
[6. Create Patient (Assigned to Doctor)]                             [7. List / Search Patients]
         │
         ├────────────────────────────────────────────┐
         ▼                                            ▼
[8. Book Appointment (Patient + Doctor)]     [9. Upload Record with Attachment]
         │                                            │
         ▼                                            ▼
[10. Update Appointment Status]              [11. Download Medical Report]
         │                                            │
         └────────────────────┬───────────────────────┘
                              ▼
                     [12. GET /api/dashboard]
                     (Check Redis caching & stats)
```

### Postman Setup Steps:
1. **Create an Environment** named `CareBase Local`:
   - Variable `base_url` = `http://localhost:5000/api`
   - Variable `token` = *(leave blank initially)*
2. **In `POST /api/auth/login` Tests Tab**, add this automatic token extraction script:
   ```javascript
   if (pm.response.code === 200) {
       var jsonData = pm.response.json();
       pm.environment.set("token", jsonData.token);
   }
   ```
3. **In Collection Authorization Tab**:
   - Type: `Bearer Token`
   - Token: `{{token}}`
   All requests will automatically inherit this header.
