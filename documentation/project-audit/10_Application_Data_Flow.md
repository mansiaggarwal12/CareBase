# 10. Application Data Flow Tracing

This document traces actual, source-code-verified end-to-end data flows across CareBase, showing the progression from user actions in the frontend down to database operations and back.

---

## 1. Flow 1: User Login and Session Initialization

```
User Action:
1. User enters email and password into frontend/src/pages/Login.jsx and clicks "Sign In".
   |
Frontend Processing:
2. Login.jsx calls login(email, password) exposed by AuthContext.jsx.
3. AuthContext sends HTTP POST /api/auth/login via axios instance in api.js.
   |
Network Boundary:
4. HTTP POST http://localhost:5000/api/auth/login
   Headers: Content-Type: application/json
   Body: { "email": "doctor@hospital.com", "password": "Password123" }
   |
Backend Routing & Middleware:
5. server.js routes request to authRoutes.js.
6. express-validator checks email format and password presence.
7. server.js dispatches to authController.login().
   |
Database Operation:
8. User.findOne({ email }).select('+password') queries MongoDB 'users' collection.
9. user.comparePassword(candidatePassword) invokes bcrypt.compare().
   |
Token Generation:
10. jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' }) creates signed JWT.
11. Controller returns HTTP 200 with { _id, name, email, role, token }.
    |
Frontend Response Handling:
12. Axios receives response.
13. AuthContext saves 'carebase_token' and 'carebase_user' to localStorage.
14. AuthContext dispatches LOGIN_SUCCESS, updating global React state.
15. Login.jsx triggers navigate('/dashboard') or navigate('/patient-dashboard').
```

---

## 2. Flow 2: Creating a Patient Profile

```
User Action:
1. Doctor fills out form at /patients/new (PatientForm.jsx) and clicks "Add Patient".
   |
Frontend Processing:
2. PatientForm validates that contact is a 10-digit number and age is within range.
3. Form dispatches api.post('/patients', form).
   |
Axios Interceptor:
4. Request interceptor in api.js injects:
   Authorization: Bearer eyJhbGciOiJIUzI1Ni...
   |
Network Boundary:
5. HTTP POST http://localhost:5000/api/patients
   |
Backend Authentication & RBAC:
6. authMiddleware.protect verifies JWT signature and fetches user document.
7. authMiddleware.authorize('admin', 'doctor') confirms user.role is permitted.
   |
Validation:
8. express-validator in patientRoutes.js validates name, age (0-150), gender, and contact.
   |
Controller & Database Operations:
9. patientController.createPatient() calls Patient.create(req.body).
10. Mongoose validates schema constraints and inserts document into 'patients' collection.
11. patientController calls deleteCache('dashboard_stats') via config/redis.js to invalidate stale dashboard cache.
12. Controller returns HTTP 201 Created with populated patient document.
    |
Frontend State Update:
13. Axios resolves promise in PatientForm.jsx.
14. PatientForm triggers navigate('/patients').
15. Patients.jsx mounts, invokes fetchPatients(), and renders the updated patient list.
```

---

## 3. Flow 3: Creating a Medical Diagnostic Encounter with Report Upload

```
User Action:
1. Doctor opens /records (Records.jsx), selects a Patient and Doctor, types diagnosis and prescription, selects an "ecg.pdf" file, and clicks "Save Record".
   |
Frontend Processing:
2. Records.jsx builds a standard browser FormData object:
   formData.append('patient', form.patient);
   formData.append('doctor', form.doctor);
   formData.append('diagnosis', form.diagnosis);
   formData.append('prescription', form.prescription);
   formData.append('reportFile', fileRef.current.files[0]);
3. Dispatches api.post('/records', formData, {
     headers: { 'Content-Type': 'multipart/form-data' },
     onUploadProgress: (progressEvent) => updateProgressBar(...)
   });
   |
Network Boundary:
4. HTTP POST multipart/form-data with binary boundary payload.
   |
Backend Upload Processing:
5. uploadMiddleware.js (Multer) intercepts the multipart stream.
6. fileFilter checks mimetype against ['application/pdf', 'image/jpeg', 'image/png'].
7. diskStorage writes file to backend/uploads/ with unique timestamp prefix:
   e.g., 1730475100000-ecg.pdf
8. Multer attaches file metadata to req.file.
   |
Controller & Database Operation:
9. recordController.createRecord() reads req.body fields and req.file metadata.
10. Creates document in MongoDB 'medicalrecords' collection:
    {
      patient: ObjectId(...),
      doctor: ObjectId(...),
      diagnosis: "Stage 1 Hypertension",
      prescription: "Amlodipine 5mg",
      reportFile: "1730475100000-ecg.pdf",
      reportFileName: "ecg.pdf"
    }
11. Controller populates patient and doctor references and returns HTTP 201.
    |
Frontend State Update:
12. Upload progress bar hits 100%.
13. Form resets, Records.jsx re-fetches list, and the new record displays a download link:
    <a href="/api/records/download/1730475100000-ecg.pdf">📄 ecg.pdf</a>
```

---

## 4. Flow 4: Patient Portal Self-Service Dashboard Retrieval

```
User Action:
1. Logged-in patient visits /patient-dashboard.
   |
Frontend Processing:
2. PatientDashboard.jsx issues parallel API calls:
   - api.get('/appointments')
   - api.get('/records')
   - api.get('/patients')
   |
Backend Execution (Appointment Scoping):
3. appointmentController.getAppointments() checks req.user.role === 'patient'.
4. Queries Patient.findOne({ user: req.user._id }).
5. Scopes query to query.patient = myPatient._id.
6. Returns only the calling patient's appointments.
   |
Backend Execution (Records Scoping):
7. recordController.getRecords() checks req.user.role === 'patient'.
8. Queries Patient.findOne({ user: req.user._id }).
9. Scopes query to query = { patient: myPatient._id }.
10. Returns only the calling patient's medical records.
    |
Frontend UI Rendering:
11. PatientDashboard.jsx renders demographic overview, appointment list, and medical records table.
```

