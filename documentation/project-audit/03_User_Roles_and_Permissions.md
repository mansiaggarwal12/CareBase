# 03. User Roles and Permissions Audit

This document examines the exact implementation of user roles, authorization boundaries, backend permission enforcement, and user interface segregation in **CareBase**.

---

## 1. Role Definitions and Identification

The system defines user roles in the `role` enum field of the `User` Mongoose schema (`backend/models/User.js`):

```javascript
role: {
  type: String,
  enum: ['admin', 'doctor', 'patient'],
  default: 'doctor',
}
```

CareBase supports three distinct user roles:
1. **Admin**
2. **Doctor**
3. **Patient**

No other roles (such as Nurse, Pharmacist, Lab Technician, or Receptionist) exist in the current codebase.

---

## 2. Detailed Audit by Role

### 2.1 The Admin Role

#### 1. Account Creation
- **Mechanism**: An Admin account is created via the public registration endpoint `POST /api/auth/register` by passing `"role": "admin"`, or directly via database seeding/administrative scripts.
- **Vulnerability Note**: Any visitor can currently select `"role": "admin"` during registration on the frontend form (`frontend/src/pages/Register.jsx`), granting themselves full administrative rights. There is no invitation token, master secret, or approval gate.

#### 2. Authentication & Identification
- Signs in via `POST /api/auth/login`. Receives JWT containing `{ id: user._id }`.
- Frontend `AuthContext` stores the user object with `role: 'admin'`.

#### 3. Available Interfaces and Dashboards
- Redirected to `/dashboard` upon login.
- Accesses full hospital administrative analytics (`Dashboard.jsx`).
- Navigation sidebar includes:
  - *Dashboard* (`/dashboard`)
  - *All Patients* (`/patients`)
  - *Add Patient* (`/patients/new`)
  - *Appointments* (`/appointments`)
  - *Medical Records* (`/records`)
  - *Doctors* (`/doctors`) — **Exclusive to Admin**.

#### 4. Permitted Operations
- **Patient Management**: Full CRUD operations. Can create, read, update, and **delete** patient profiles.
- **Doctor Management**: Full CRUD operations. Can create, read, update, and **delete** doctor profiles.
- **Appointment Management**: Full CRUD operations. Can book consultations, update statuses, and cancel appointments.
- **Medical Records**: Full CRUD operations. Can view all records across all patients, create new records with file attachments, update records, and delete records.

#### 5. Backend Authorization Enforcement
- Handled via `authorize('admin')` or `authorize('admin', 'doctor')` middleware in `backend/middleware/authMiddleware.js`.
- Deleting a patient (`DELETE /api/patients/:id`) is strictly guarded by `authorize('admin')`.
- All doctor write operations (`POST`, `PUT`, `DELETE /api/doctors`) are strictly guarded by `authorize('admin')`.

---

### 2.2 The Doctor Role

#### 1. Account Creation
- Default role during registration if not specified.
- Registered via `POST /api/auth/register` with `"role": "doctor"`.

#### 2. Available Interfaces and Dashboards
- Redirected to `/dashboard` upon login.
- Accesses hospital metrics dashboard (`Dashboard.jsx`).
- Navigation sidebar includes:
  - *Dashboard* (`/dashboard`)
  - *All Patients* (`/patients`)
  - *Add Patient* (`/patients/new`)
  - *Appointments* (`/appointments`)
  - *Medical Records* (`/records`)
- *Doctors* navigation link is hidden.

#### 3. Permitted Operations
- **Patient Management**: Can view all patients, search by name, filter by admission status, create new patient profiles, and update existing patient details.
- **Doctor Directory**: Can view doctor roster (`GET /api/doctors`).
- **Appointment Management**: Can view all appointments, book appointments for patients, update appointment statuses (`confirmed`, `completed`, `cancelled`), and cancel/delete appointments.
- **Medical Records**: Can create new medical diagnostic records, enter prescriptions and clinical notes, upload PDF/image reports (up to 5 MB), update records, and delete records.

#### 4. Restricted Operations
- **Patient Deletion**: Prohibited. `DELETE /api/patients/:id` returns HTTP `403 Forbidden` (`Role 'doctor' is not authorized for this action`).
- **Doctor Management**: Prohibited from creating, updating, or deleting doctor entries (`POST`, `PUT`, `DELETE /api/doctors` return HTTP `403 Forbidden`).

---

### 2.3 The Patient Role

#### 1. Account Creation
- Registered via `POST /api/auth/register` selecting `"patient"` in the role selector.
- Creates a `User` document with `role: 'patient'`.

#### 2. The Patient-User Linkage Gap (Critical Architecture Note)
- In the `Patient` model, there is a field `user: { type: ObjectId, ref: 'User', default: null }`.
- When a user registers as a patient, `authController.register` creates a `User` document but **does not create a corresponding `Patient` document** or prompt for demographic data (age, gender, contact).
- Unless an Admin or Doctor manually links the `Patient.user` field to that `User._id` in the database, the patient's dashboard will display: *"No patient profile linked to this user account. Contact hospital administration."*

#### 3. Available Interfaces and Dashboards
- Redirected automatically to `/patient-dashboard` upon login.
- Sidebar is strictly stripped down to:
  - *My Dashboard* (`/patient-dashboard`)
  - *My Appointments* (`/appointments`)
  - *My Records* (`/records`)
  - *Logout*
- Hidden from sidebar: *Dashboard* (hospital stats), *All Patients*, *Add Patient*, *Doctors*.

#### 4. Permitted Operations (When Linked)
- Can view personal profile information (name, age, gender, blood group, contact, address, admission status).
- Can view own appointments.
- Can view own diagnostic records and prescriptions.
- Can download attached medical lab report files.

#### 5. Restricted Operations and Backend Scoping
- **Scoped Querying on Backend**:
  - `GET /api/appointments`: The controller explicitly checks `if (req.user.role === 'patient')`. It queries `Patient.findOne({ user: req.user._id })` and restricts results to `query.patient = myPatient._id`. If no profile is linked, it returns an empty array.
  - `GET /api/appointments/:id`: Controller verifies that the appointment belongs to the logged-in patient; otherwise returns HTTP `403 Access denied`.
  - `GET /api/records`: Scoped strictly to `query = { patient: myPatient._id }`.
- **Prohibited Write Operations**:
  - Creating or updating appointments (`POST`, `PUT`, `DELETE /api/appointments` are guarded by `authorize('admin', 'doctor')`). Patients cannot self-book appointments through the API.
  - Creating or editing patients (`POST`, `PUT`, `DELETE /api/patients` require `admin` or `doctor`).
  - Creating or editing records (`POST`, `PUT`, `DELETE /api/records` require `admin` or `doctor`).

---

## 3. Permissions Matrix

The following table summarizes the actual permissions implemented and enforced across all resources:

| Resource & Operation | HTTP Method | Endpoint | Admin | Doctor | Patient | Backend Enforcement |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **Auth: Current Profile** | `GET` | `/api/auth/me` | Yes | Yes | Yes | `protect` |
| **Dashboard Stats** | `GET` | `/api/dashboard` | Yes | Yes | Yes* | `protect` (*UI redirects patient to portal) |
| **List Patients** | `GET` | `/api/patients` | Yes | Yes | Yes* | `protect` (*UI hides patient link) |
| **Get Patient by ID** | `GET` | `/api/patients/:id` | Yes | Yes | Yes* | `protect` (*no patient-specific ownership check) |
| **Create Patient** | `POST` | `/api/patients` | Yes | Yes | No | `authorize('admin', 'doctor')` -> 403 |
| **Update Patient** | `PUT` | `/api/patients/:id` | Yes | Yes | No | `authorize('admin', 'doctor')` -> 403 |
| **Delete Patient** | `DELETE` | `/api/patients/:id` | **Yes** | **No** | **No** | `authorize('admin')` -> 403 |
| **List Doctors** | `GET` | `/api/doctors` | Yes | Yes | Yes | `protect` |
| **Create Doctor** | `POST` | `/api/doctors` | **Yes** | **No** | **No** | `authorize('admin')` -> 403 |
| **Update Doctor** | `PUT` | `/api/doctors/:id` | **Yes** | **No** | **No** | `authorize('admin')` -> 403 |
| **Delete Doctor** | `DELETE` | `/api/doctors/:id` | **Yes** | **No** | **No** | `authorize('admin')` -> 403 |
| **List Appointments** | `GET` | `/api/appointments` | All | All | **Own Only** | Scoped by `req.user.role === 'patient'` |
| **Get Appointment Details**| `GET` | `/api/appointments/:id`| All | All | **Own Only** | ID comparison with 403 rejection |
| **Create Appointment** | `POST` | `/api/appointments` | Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **Update Appointment** | `PUT` | `/api/appointments/:id`| Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **Delete Appointment** | `DELETE` | `/api/appointments/:id`| Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **List Medical Records** | `GET` | `/api/records` | All | All | **Own Only** | Scoped by `req.user.role === 'patient'` |
| **Get Record by ID** | `GET` | `/api/records/:id` | Yes | Yes | Yes* | `protect` (*ownership check missing on single get) |
| **Create Medical Record** | `POST` | `/api/records` | Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **Update Medical Record** | `PUT` | `/api/records/:id` | Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **Delete Medical Record** | `DELETE` | `/api/records/:id` | Yes | Yes | **No** | `authorize('admin', 'doctor')` -> 403 |
| **Download Report File** | `GET` | `/api/records/download/:file`| Yes | Yes | Yes | `protect` |

---

## 4. Key Authorization Gaps and Findings

1. **Self-Assigned Admin Privilege**: Any user registering on the public registration page can assign themselves the `admin` role, gaining unrestricted delete permissions across the system.
2. **Missing Ownership Check on `GET /api/records/:id`**: While `getRecords` properly scopes records for patients, `getRecordById` only checks `findById(req.params.id)` and does not verify whether the patient ID on the record matches the requesting user's patient ID.
3. **Missing Ownership Check on `GET /api/patients/:id`**: An authenticated user with role `patient` could technically call `GET /api/patients/<any_id>` and retrieve demographic and clinical data of other patients if they know the ObjectId.
4. **Patient Self-Booking Missing**: Patients cannot book their own appointments; the API restricts `POST /api/appointments` to `admin` and `doctor`.

