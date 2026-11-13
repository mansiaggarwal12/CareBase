# CareBase — Verified Project Change Log

**Project:** CareBase – Patient Record and Healthcare Management System  
**Course:** Back End Engineering-II (CS302 / BE-II)  
**Standard:** All entries record verified source code modifications, verified test executions, and technical decisions. Unverified or historical estimates are clearly marked.

---

## Change Classification Standards

- **[VERIFIED - CODE & TEST]:** Modifications directly verified through inspection of active source files and executed test suites.
- **[RECONSTRUCTED]:** Inferred from code state prior to initial single-commit Git snapshot (`82a34e9`).

---

## Chronological Change Record

### Entry 1: Initial System Implementation
- **Date / Milestone:** 2026-11-01 (Commit `82a34e9`)
- **Status:** [RECONSTRUCTED FROM GIT SNAPSHOT `82a34e9`]
- **Scope & Modules:** Monolithic MERN stack foundation
  - Express 5 REST API backend with modular routers (`auth`, `patients`, `doctors`, `appointments`, `records`, `dashboard`).
  - MongoDB Atlas integration via Mongoose 9 with models: `User`, `Patient`, `Doctor`, `Appointment`, `MedicalRecord`.
  - JWT authentication and bcrypt password hashing with 2 initial roles (`admin`, `doctor`).
  - Multer file upload handling for medical records (5 MB limit, PDF/image MIME filter).
  - Winston & Morgan logging streams (`logs/combined.log`, `logs/error.log`).
  - Redis caching on `/api/dashboard` (60s TTL, cache-aside pattern).
  - React 18 frontend with Vite 8, React Router 7, Bootstrap 5 UI.
  - Multi-container Docker Compose and GitHub Actions CI.
- **Verification:** System operational on ports 5000 (backend) and 3000 (frontend).

---

### Entry 2: Mongoose 9.x Middleware Bug Resolution (`next is not a function`)
- **Date / Milestone:** 2026-11-01 (Session Debugging)
- **Status:** [VERIFIED - CODE & TEST]
- **Issue Description:** During registration (`POST /api/auth/register`), the server threw:
  `500 - next is not a function - /api/auth/register - POST`
- **Root Cause Analysis:**
  Mongoose 9.x changed the behavior of asynchronous middleware. Previously, in Mongoose 6/7/8 callback-style hooks, developers defined `userSchema.pre('save', async function(next) { ... next(); })`. In Mongoose 9+, an `async` pre-save function returns a Promise and does **not** receive a `next` callback function. Instead, the first argument passed by Mongoose 9 to an async hook is the `SaveOptions` object. Calling `next()` on this object caused JavaScript to throw `TypeError: next is not a function`.
- **Files Modified:**
  - `backend/models/User.js`: Lines 36–39.
- **Exact Code Change:**
  ```javascript
  // BEFORE (Faulty in Mongoose 9):
  userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
  });

  // AFTER (Correct Mongoose 9 Async Pattern):
  userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
  });
  ```
- **Tests Executed & Verified Results:**
  - Executed custom verification suite `verify_auth.js` (6 unit tests, 100% passed).
  - Executed end-to-end database script `e2e_db_test.js` against live MongoDB Atlas: user created, bcrypt hash verified in database, duplicate email rejected with MongoError 11000, test user deleted.

---

### Entry 3: Three-Tier Role-Based Access Control & Patient Portal Extension
- **Date / Milestone:** 2026-11-01 (Feature Extension)
- **Status:** [VERIFIED - CODE & TEST]
- **Motivation:** Expand the existing two-role system (`admin`, `doctor`) to include a `patient` persona allowing patients to self-register, log in, and view only their own medical history and appointments without seeing or mutating other patients' records.
- **Implementation Details:**
  1. **User Model (`backend/models/User.js`):**
     - Updated role enum: `enum: ['admin', 'doctor', 'patient']`.
  2. **Patient Model (`backend/models/Patient.js`):**
     - Added `user` reference field: `user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }`.
     - Added sparse index: `patientSchema.index({ user: 1 }, { sparse: true })`.
  3. **Patient Controller (`backend/controllers/patientController.js`):**
     - `getPatients`: If `req.user.role === 'patient'`, filters by `{ user: req.user._id }` and returns only the caller's linked record.
     - `getPatientById`: Verifies `patient.user?.toString() === req.user._id.toString()`; returns `403 Forbidden` (`{ "message": "Access denied" }`) if caller attempts cross-patient access.
  4. **Appointment Controller (`backend/controllers/appointmentController.js`):**
     - `getAppointments`: Scopes queries to `myPatient._id` for patient callers.
     - `getAppointmentById`: Rejects cross-patient lookups with `403 Forbidden`.
  5. **Medical Record Controller (`backend/controllers/recordController.js`):**
     - `getRecords`: Scopes queries to `myPatient._id` for patient callers.
  6. **Route Permissions Guarding:**
     - `backend/routes/patientRoutes.js`: `POST /` and `PUT /:id` guarded by `authorize('admin', 'doctor')`.
     - `backend/routes/appointmentRoutes.js`: `POST /`, `PUT /:id`, and `DELETE /:id` guarded by `authorize('admin', 'doctor')`.
     - `backend/routes/recordRoutes.js`: `POST /`, `PUT /:id`, and `DELETE /:id` guarded by `authorize('admin', 'doctor')`.
  7. **Frontend Patient Portal:**
     - `frontend/src/pages/Register.jsx`: Added "Patient (Self Registration)" dropdown option; redirects to `/patient-dashboard`.
     - `frontend/src/pages/Login.jsx` & `frontend/src/context/AuthContext.jsx`: Enabled role-based redirect upon login.
     - `frontend/src/components/Sidebar.jsx`: Conditional navigation showing "My Dashboard", "My Appointments", "My Records" to patients while hiding staff patient/doctor management tools.
     - `frontend/src/pages/PatientDashboard.jsx`: Created dedicated patient summary portal displaying personal demographics, upcoming appointments, recent medical records, and "not yet linked" guidance.
     - `frontend/src/App.jsx`: Added protected `/patient-dashboard` route and role-aware redirect on `/`.
- **Tests Executed & Verified Results:**
  - Integration suite `test_patient_role.js` executed against live MongoDB Atlas:
    - Test 1: User created with role `patient` -> PASS
    - Test 2: Password hashed with bcrypt; `comparePassword` matches -> PASS
    - Test 3: Invalid role (`nurse`) rejected by schema validation -> PASS
    - Test 4: Patient document stores `user` ObjectId ref -> PASS
    - Test 4b: `Patient.findOne({ user: testUserId })` isolation query -> PASS
    - Test 5: Duplicate email rejected (MongoError 11000) -> PASS
    - Result: 6 passed, 0 failed.
  - Frontend production build: `npx vite build` succeeded (100 modules transformed, 0 errors).

---

### Entry 4: Documentation Audit, Two-Track Restructuring, and Mandatory Policy
- **Date / Milestone:** 2026-11-01 (Governance & Documentation)
- **Status:** [VERIFIED - DOCUMENTATION & REPOSITORY STRUCTURE]
- **Motivation:** Align project documentation with real source code, eliminate obsolete two-role references, separate technical documentation from academic reports, and establish a permanent documentation policy.
- **Changes Applied:**
  1. Created `docs/academic/` directory for university evaluator documentation.
  2. Updated `README.md`, `docs/CareBase_Technical_Guide.md`, `docs/API_Reference.md`, `docs/Setup_and_Execution_Guide.md`, and `docs/Project_File_Guide.md`.
  3. Created `docs/Change_Log.md`, `docs/Testing_and_Quality.md`, and `docs/Architecture_and_Data_Flow.md`.
  4. Migrated and synchronized academic documentation in `docs/academic/`:
     - `Academic_Project_Report.md` & `CareBase_Academic_Report.docx`
     - `Requirements_and_Use_Cases.md`
     - `Syllabus_Coverage_Matrix.md`
     - `Viva_Questions_and_Answers.md`
     - `Project_Demonstration_Guide.md`
     - `Academic_Change_Record.md`
  5. Established permanent mandatory documentation workflow for all future engineering changes.

