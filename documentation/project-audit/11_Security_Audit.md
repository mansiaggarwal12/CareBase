# 11. Security and Data Protection Audit

This document presents a comprehensive security audit of the **CareBase** source code, analyzing vulnerability surfaces, cryptographic controls, access controls, input sanitization, and compliance considerations.

---

## 1. Executive Security Assessment

CareBase implements foundational security controls appropriate for an academic prototype:
- Passwords hashed with 10 salt rounds of bcrypt before database write.
- Cryptographically signed JWT tokens for stateless API authorization.
- Explicit CORS whitelist origin configuration.
- Parameterized Mongoose queries providing protection against SQL/NoSQL injection in standard query parameters.
- Centralized error handler masking database internal error messages in production.

However, several critical architectural vulnerabilities and gaps exist that must be remediated prior to clinical or production deployment.

---

## 2. In-Depth Vulnerability Analysis

### 2.1 Critical Vulnerability: Self-Assigned Administrative Role
- **Location**: `frontend/src/pages/Register.jsx` and `backend/controllers/authController.js`.
- **Evidence**:
  ```javascript
  // backend/controllers/authController.js
  const { name, email, password, role } = req.body;
  ...
  const user = await User.create({ name, email, password, role });
  ```
- **Severity**: **CRITICAL**.
- **Impact**: The public registration API endpoint allows arbitrary clients to pass `"role": "admin"`. Anyone can register an admin account and gain permissions to delete any patient, doctor, or record in the system.
- **Remediation**: The registration controller should default `role` strictly to `'patient'` (or require an invitation token / administrative approval flow for doctor/admin creation).

---

### 2.2 Broken Object Level Authorization (BOLA / IDOR) on Patient and Record Retrieval

#### Finding A: Direct Patient ID Access (`GET /api/patients/:id`)
- **Location**: `backend/controllers/patientController.js` (`getPatientById`).
- **Evidence**:
  ```javascript
  const getPatientById = async (req, res, next) => {
    try {
      const patient = await Patient.findById(req.params.id)
        .populate('assignedDoctor', 'name specialization contact email');
      ...
      res.json(patient);
    } catch (error) { next(error); }
  };
  ```
- **Severity**: **HIGH**.
- **Impact**: Any authenticated user (including a user with role `patient`) can supply any valid MongoDB ObjectId in the URL and retrieve that patient's name, age, contact, address, blood group, medical history, and assigned doctor.
- **Remediation**: Add role-based ownership checks in `getPatientById`: if `req.user.role === 'patient'`, verify that `patient.user.toString() === req.user._id.toString()`.

#### Finding B: Direct Medical Record ID Access (`GET /api/records/:id`)
- **Location**: `backend/controllers/recordController.js` (`getRecordById`).
- **Evidence**:
  ```javascript
  const getRecordById = async (req, res, next) => {
    try {
      const record = await MedicalRecord.findById(req.params.id)
        .populate('patient', 'name age gender')
        .populate('doctor', 'name specialization');
      ...
      res.json(record);
    } catch (error) { next(error); }
  };
  ```
- **Severity**: **HIGH**.
- **Impact**: While list endpoints are properly scoped, any authenticated user can query any medical record by ID and view private clinical diagnoses, prescriptions, and notes.

---

### 2.3 Local File Storage and Path Traversal Considerations
- **Location**: `backend/middleware/uploadMiddleware.js` and `backend/controllers/recordController.js` (`downloadFile`).
- **Evidence**:
  ```javascript
  const downloadFile = (req, res, next) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join(__dirname, '..', 'uploads', filename);
      res.download(filePath, (err) => { ... });
    } catch (error) { next(error); }
  };
  ```
- **Severity**: **MEDIUM**.
- **Impact**: If an attacker supplies `..%2F` or path traversal sequences in `:filename`, they could attempt to traverse out of the uploads directory. While `path.join` normalizes paths, Express route parameters should be explicitly sanitized using `path.basename(filename)`.
- **Public Upload Exposure**: In `server.js`, `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))` exposes uploaded files statically without checking JWT authorization if an attacker knows or guesses the filename.

---

### 2.4 Lack of Rate Limiting
- **Location**: `backend/server.js` and `backend/routes/authRoutes.js`.
- **Severity**: **MEDIUM**.
- **Impact**: Neither the global Express application nor the authentication routes implement rate limiting (e.g., via `express-rate-limit`). The `/api/auth/login` endpoint is vulnerable to brute-force credential stuffing attacks.

---

### 2.5 Security Audit Matrix

| Security Domain | Current Implementation Status | Evaluation |
| :--- | :--- | :--- |
| **Password Storage** | Bcrypt with 10 salt rounds | **Compliant** |
| **Session Integrity**| 7-day signed JWT | **Compliant** (Shorten TTL + Refresh token recommended for production) |
| **RBAC Enforcement** | `authorize()` middleware in Express | **Compliant** on write operations; incomplete on single-GET routes |
| **Input Validation** | `express-validator` on core fields | **Compliant** on core entities |
| **SQL/NoSQL Injection**| Mongoose ODM parameterized queries | **Protected** against standard injection |
| **File Upload Filter**| Restricts mime types to PDF/Images, 5MB | **Compliant** |
| **Rate Limiting** | None | **Missing** |
| **Audit Logging** | Winston combined and error files | **Functional** (No dedicated audit trail for patient data access) |
| **Security Headers** | Helmet not installed | **Missing** (X-Frame-Options, CSP, HSTS not set) |

