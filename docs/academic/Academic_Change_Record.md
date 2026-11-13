# CareBase — Academic Change Record and Syllabus Impact Analysis

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Project:** CareBase – Patient Record and Healthcare Management System  
**Document Purpose:** Records the academic, architectural, and evaluation impact of key technical modifications, providing student-friendly rationales for viva defense.

---

## 1. Overview of Key Project Evolutions

During the engineering lifecycle of CareBase, two major architectural enhancements and bug resolutions took place:
1. **The Mongoose 9.x Async Middleware Bug Resolution:** Resolving `500 - next is not a function - /api/auth/register - POST`.
2. **The Three-Tier Role-Based Access Control & Patient Portal Extension:** Introducing the `patient` user role and data isolation mechanics alongside existing `admin` and `doctor` roles.

This document details how each change impacts the academic report, requirements matrix, system design diagrams, and viva defense.

---

## 2. Change Item 1: Mongoose 9.x Pre-Save Hook Resolution

### 2.1 Academic Context & Problem Description
In Chapter 5 (Mongoose ODM and Lifecycle Hooks) of the Back End Engineering curriculum, students learn how to implement Mongoose document middleware—specifically `pre('save')` hooks to automate password hashing before saving user credentials.

During user registration testing, invoking `POST /api/auth/register` produced an unhandled server error:
`500 - TypeError: next is not a function - /api/auth/register - POST`

### 2.2 Technical Root Cause Explained for Viva
- In older Mongoose versions (v5/v6/v7), middleware followed a callback paradigm: `schema.pre('save', function(next) { ... next(); })`.
- In modern Mongoose (v8/v9+), asynchronous middleware functions returning a Promise (`async function`) **no longer receive a `next` callback parameter**.
- When an `async` function is provided, Mongoose 9 passes a `SaveOptions` object as the first parameter. Consequently, the identifier `next` in `async function (next)` was holding a plain JavaScript object `{}` instead of a function pointer. Calling `next()` caused the V8 engine to throw `TypeError: next is not a function`.

### 2.3 Impact on Course Concepts & Academic Report
- **Course Concept Demonstrated:** Chapter 5 (Mongoose Lifecycle Hooks & Modern Promise-based Middleware).
- **Academic Learning Outcome:** Students must understand the evolution of JavaScript asynchronous paradigms—specifically the migration from node-style error-first callbacks (`next(err)`) to native ECMAScript Promises (`async/await`).
- **Files Modified:** `backend/models/User.js`.
- **Viva Defense Tip:** When asked *"How does Mongoose handle asynchronous middleware?"*, explain:
  > *"In Mongoose 9, async pre-save hooks return a Promise and do not accept a `next` callback. Mongoose resolves or rejects the promise automatically based on the function execution."*

---

## 3. Change Item 2: Three-Tier RBAC & Patient Isolation Extension

### 3.1 Academic Context & Motivation
Originally, CareBase supported two administrative roles: `admin` and `doctor`. While this satisfied basic clinical requirements, in academic evaluations examiners often ask:
> *"Can patients register and see their own medical records, or is the system only for hospital staff?"*

To achieve comprehensive syllabus coverage in Chapter 4 (Role-Based Access Control) and Chapter 6 (Role-Specific UI Rendering), the system was extended to support a third actor: the **Patient (`patient`)**.

### 3.2 Architectural & Design Impact

| Dimension | Previous State (2 Roles) | Enhanced State (3 Roles) | Academic Justification |
|---|---|---|---|
| **User Role Enum** | `['admin', 'doctor']` | `['admin', 'doctor', 'patient']` | Fulfills real-world patient self-service paradigm. |
| **Patient Document** | Unlinked clinical record | Contains `user: ObjectId ref User` with sparse index | Creates secure relational link between auth account and clinical history. |
| **API Scoping** | All authenticated users see all patients | Patients only receive `{ user: req.user._id }` | Fulfills healthcare privacy compliance (HIPAA / GDPR data isolation). |
| **Route Protection** | Generic `protect` on writes | `authorize('admin', 'doctor')` on patient/appointment/record creation | Prevents patients from spoofing prescriptions or enrolling patients. |
| **Client UI** | Single `/dashboard` | Separate `/dashboard` (staff) and `/patient-dashboard` (patient) | Demonstrates role-based navigation and conditional rendering in React. |

### 3.3 Patient Record Ownership Isolation Algorithm
To prevent malicious patients from inspecting other patients' medical histories by altering URL parameters (Insecure Direct Object Reference - IDOR):

```javascript
// Controller-level ownership check in patientController.js
if (req.user.role === 'patient') {
  if (patient.user?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Access denied' });
  }
}
```

### 3.4 Impact on Academic Artifacts
1. **Requirements Specification:** Added Functional Requirements `FR-06` and `FR-07` for patient portal browsing and ownership isolation.
2. **Use Case Catalog:** Added `UC-01` (Patient Self-Registration) and `UC-02` (Patient Record Privacy Enforcement).
3. **Database Schema Dictionary:** Added `user` foreign key field to `Patient` collection with a sparse index (`patientSchema.index({ user: 1 }, { sparse: true })`).
4. **Syllabus Coverage Matrix:** Upgraded Topic 4.16 (RBAC) from partial to fully implemented across three distinct authorization tiers.
5. **Viva Preparation Guide:** Added questions on IDOR prevention, sparse indexes in MongoDB, and controller-level data isolation.

---

## 4. Summary Table: Academic Impact Traceability

| Engineering Change | Course Syllabus Topic | Primary File Affected | Academic Report Impact | Viva Questions Affected |
|---|---|---|---|:---:|
| **Async Hook Migration** | Ch. 5 (Mongoose Hooks & Middleware) | `backend/models/User.js` | Updated Section 5.1 & 6.6 | Q12, Q15, Q38 |
| **Role Enum Expansion** | Ch. 4 (Authentication & RBAC) | `backend/models/User.js` | Updated Table 2.2 & Sec 1.6 | Q35, Q41 |
| **User-Patient Ref Field** | Ch. 5 (Document Referencing & Indexes) | `backend/models/Patient.js` | Updated Table 6.2 (Data Dict) | Q18, Q42 |
| **Patient Isolation Logic** | Ch. 4 (Controller Logic & Security) | `patientController.js`, `recordController.js` | Updated Section 5.2 & 9.3 | Q35, Q43 |
| **Patient Portal UI** | Ch. 6 (React Router & Conditional UI) | `frontend/src/pages/PatientDashboard.jsx` | Updated Chapter 8 (UI Walkthrough) | Q28, Q44 |

