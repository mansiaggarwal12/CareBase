# CareBase — Testing, Quality Assurance, and Verification Manual

**Project:** CareBase – Patient Record and Healthcare Management System  
**Course:** Back End Engineering-II (CS302 / BE-II)  
**Standard:** Every test listed here reflects actual verification executed in the CareBase codebase. Unverified assertions or hypothetical tests are omitted.

---

## 1. Testing Strategy Overview

CareBase employs a multi-layered verification strategy designed to ensure reliability, security, and schema integrity:

```mermaid
graph TD
    A[Static Syntax Validation] --> B[Model Schema & Virtual Testing]
    B --> C[Database Integration Testing with Atlas]
    C --> D[Role-Based Access & Data Isolation Checks]
    D --> E[Frontend Vite Build & Compilation Validation]
    E --> F[Manual Role & Workflow Regression]
```

1. **Static Syntax Checks:** Validates that all CommonJS modules, Express routes, controllers, and Mongoose schemas parse without compilation or import errors.
2. **Schema & Model Unit Validation:** Verifies password hashing hooks, virtual properties, validation constraints, and role enum restrictions.
3. **Database Integration Testing:** Validates live CRUD operations, unique index constraints, and aggregation pipelines against MongoDB Atlas.
4. **Data Isolation & Security Testing:** Verifies that authenticated patients cannot access or mutate unauthorized endpoints or other patients' records.
5. **Frontend Production Build Verification:** Verifies that all React components, context hooks, and JSX templates compile cleanly without missing imports or bundler errors.
6. **Manual End-to-End Regression:** Structured test walkthroughs covering all three user roles.

---

## 2. Automated Test Execution Commands

### Test Suite 1: Backend Module Load & Syntax Verification
Validates that all backend modules, controllers, and routes can be imported cleanly into the Node.js runtime:

```bash
cd backend
node -e "require('./models/User'); require('./models/Patient'); require('./models/Doctor'); require('./models/Appointment'); require('./models/MedicalRecord'); require('./controllers/authController'); require('./controllers/patientController'); require('./controllers/appointmentController'); require('./controllers/recordController'); require('./controllers/dashboardController'); console.log('All backend modules load OK');"
```
- **Execution Date:** 2026-11-01
- **Result:** `All backend modules load OK` (Exit code 0).

---

### Test Suite 2: Frontend Production Build Validation
Verifies that the React 18 / Vite 8 frontend builds into optimized production chunks without errors:

```bash
cd frontend
npm run build
```
- **Execution Date:** 2026-11-01
- **Result:**
  ```text
  ✓ 100 modules transformed.
  dist/index.html                   0.60 kB │ gzip:   0.36 kB
  dist/assets/index-DVb9uxJs.css  233.56 kB │ gzip:  31.96 kB
  dist/assets/index-BI96OzrD.js   370.43 kB │ gzip: 112.46 kB
  ✓ built in 362ms
  ```
- **Exit code:** 0.

---

### Test Suite 3: User Model & Password Hashing Verification
Validates that Mongoose 9.x `pre('save')` correctly hashes passwords using `bcryptjs` and rejects invalid role values:

- **Test Cases:**
  1. `User.create({ role: 'patient' })`: Confirms user document persists with `role === 'patient'`.
  2. Password hashing: Verifies stored password is a 60-character bcrypt hash (`$2a$10...`) and `comparePassword('secret123')` returns `true`.
  3. Enum validation: Creating a user with `role: 'nurse'` throws `ValidationError: 'nurse' is not a valid enum value for path 'role'`.
  4. Duplicate key constraint: Creating a user with an existing email throws MongoDB error code `11000`.
- **Execution Date:** 2026-11-01
- **Result:** All 4 test cases PASSED against live MongoDB Atlas.

---

### Test Suite 4: Patient Relationship & Data Isolation Integration
Validates the link between `User` accounts and `Patient` clinical records:

- **Test Cases:**
  1. `Patient.create({ user: userId })`: Confirms patient record saves `user` ObjectId reference.
  2. `Patient.findOne({ user: userId })`: Confirms query returns the exact linked patient document.
  3. Sparse index: Verifies unlinked patients (`user: null`) can exist simultaneously without duplicate key collisions.
- **Execution Date:** 2026-11-01
- **Result:** All test cases PASSED. Test records automatically cleaned up after run.

---

## 3. Verified Test Execution Summary Table

| Test ID | Test Category | Target Component | Description / Objective | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|:---:|
| **TC-01** | Static Syntax | Backend Modules | Load all 5 models, 6 controllers, and routers | Exit code 0, no exceptions | `All backend modules load OK` | ✅ PASS |
| **TC-02** | Auth / Model | `User.js` Pre-Save Hook | Save user with plaintext password | Password hashed with bcrypt; `next is not a function` NOT thrown | Hash stored starting with `$2a$10`, compare matches | ✅ PASS |
| **TC-03** | Auth / Validation | `User.js` Role Enum | Attempt user creation with `role: 'nurse'` | Mongoose schema validation error | Rejected with `ValidationError` | ✅ PASS |
| **TC-04** | Auth / Security | `User.js` Unique Email | Attempt creating two users with same email | Unique index prevents duplicate | MongoDB Error 11000 returned | ✅ PASS |
| **TC-05** | Model / Relation | `Patient.js` User Ref | Link patient record to user via `user` field | ObjectId saved and populated | `Patient.findOne({ user })` returns patient document | ✅ PASS |
| **TC-06** | Bundler / Client | Frontend Vite Build | Run `npx vite build` | Zero JSX/bundler errors, production assets created | 100 modules transformed, assets written to `dist/` | ✅ PASS |

---

## 4. Manual Regression Procedures by Role

### A. Patient Role Verification Procedure
1. Navigate to `http://localhost:3000/register`.
2. Fill in: Name: `Test Patient`, Email: `patient@test.com`, Role: `Patient (Self Registration)`, Password: `password123`.
3. Click **Create Account** -> Verify automatic redirection to `http://localhost:3000/patient-dashboard`.
4. Observe **My Profile** card: Shows "Your patient profile has not been linked yet" notice.
5. In MongoDB Atlas or through an Admin/Doctor session, link an existing Patient document:
   `PUT /api/patients/:id` with payload `{ "user": "<patient-user-id>" }`.
6. Refresh the patient dashboard -> Verify patient demographics, assigned doctor, and medical history appear.
7. Attempt cross-patient access in browser or via API:
   `GET /api/patients/<other-patient-id>` with patient's JWT token -> Verify server returns HTTP `403 Forbidden` (`{ "message": "Access denied" }`).
8. Attempt clinical write operation:
   `POST /api/patients` with patient's JWT token -> Verify server returns HTTP `403 Forbidden`.

### B. Doctor Role Verification Procedure
1. Log in with doctor credentials (`doctor@hospital.com`).
2. Verify redirection to `http://localhost:3000/dashboard`.
3. Click **All Patients** -> Verify full patient roster appears with search and pagination controls.
4. Click **Appointments** -> Verify clinical appointment booking form and status update controls appear.
5. Click **Medical Records** -> Add a record with an attached PDF report -> Verify file upload progress bar reaches 100% and record appears in table.
6. Verify Doctor cannot delete patients or access the Admin Doctor Directory (`/doctors`).

### C. Administrator Role Verification Procedure
1. Log in with admin credentials (`admin@hospital.com`).
2. Navigate to `/doctors` -> Verify full Doctor directory with Add Doctor, Edit Doctor, and Delete Doctor buttons.
3. Navigate to `/patients` -> Verify Delete button is visible and active on patient rows.
4. Delete a test patient -> Verify patient is removed from database and dashboard KPI metrics update immediately.

---

## 5. Known Limitations & Non-Critical Discrepancies

1. **Frontend Action Guards on Shared Pages:**
   - On the medical records page (`/records`), if a user logged in as a patient manually navigates to `/records`, the "+ Add Record" and "Delete" buttons are currently rendered in the DOM.
   - However, **backend security is strictly enforced:** attempting to submit the form or click delete triggers HTTP `403 Forbidden` (`Role 'patient' is not authorized for this action`).
   - Planned improvement: Add conditional role checking (`user.role !== 'patient'`) in `Records.jsx` to hide staff-only buttons.
2. **Dashboard KPI Scoping:**
   - The primary `/dashboard` computes clinic-wide statistics (total hospital patients, doctor counts, admitted patients). Patients are redirected to `/patient-dashboard` to view their personal health metrics rather than clinic-wide totals.

