# CareBase – Patient Record and Healthcare Management System
## Formal Academic Project Report

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Degree:** Bachelor of Technology (B.Tech) in Computer Science & Engineering  
**Academic Semester:** Fifth Semester / Third Year  
**Academic Year:** 2026–2027  

---

### Preliminary Information & Placeholders

- **Student Name:** [Student Name Placeholder]  
- **Enrollment / Roll Number:** [Roll Number Placeholder]  
- **Degree Program:** Bachelor of Technology in Computer Science & Engineering  
- **Department:** Department of Computer Science & Engineering  
- **Institution / University:** [University / College Name Placeholder]  
- **Project Supervisor / Guide:** [Course Instructor / Guide Name Placeholder]  
- **Date of Submission:** [Submission Date Placeholder]  

---

### Certificate of Originality & Approval Template

```
CERTIFICATE OF APPROVAL

This is to certify that the project entitled "CareBase – Patient Record and Healthcare 
Management System", submitted by [Student Name Placeholder] (Enrollment No: [Roll Number Placeholder]), 
in partial fulfillment of the requirements for the award of the degree of Bachelor of Technology 
in Computer Science & Engineering, is an authentic record of the student's own work carried out 
under my supervision and guidance during the academic semester.

The matter embodied in this report has not been submitted by the candidate to any other 
university or institute for the award of any degree or diploma.


_______________________________               _______________________________
[Project Supervisor / Guide Name]              Head of Department
Designation, Dept. of CSE                      Department of Computer Science & Engineering
[University / College Name]                    [University / College Name]

Date: [Date Placeholder]                       Date: [Date Placeholder]
Place: [Place Placeholder]                     Place: [Place Placeholder]
```

---

### Acknowledgement Template

```
ACKNOWLEDGEMENT

I wish to express my profound gratitude and sincere respect to my project supervisor, 
[Course Instructor / Guide Name Placeholder], for their invaluable guidance, encouragement, 
and constructive critique throughout the conceptualization, system design, and implementation 
phases of this project.

I am equally grateful to the faculty members and laboratory staff of the Department of 
Computer Science & Engineering at [University / College Name Placeholder] for providing 
the computational infrastructure and academic environment necessary to bring this engineering 
effort to fruition.

Finally, I express my deepest appreciation to my family and peers for their continuous 
support and encouragement during the course of my academic journey.


[Student Name Placeholder]
Enrollment No: [Roll Number Placeholder]
```

---

### Abstract

Modern clinical institutions require dependable, centralized, and rapid access to patient medical histories to conduct effective diagnoses, allocate medical specialists, and coordinate consultations. Traditional paper-based case files and fragmented personal computer spreadsheets introduce substantial clinical hazards, including misplaced diagnostic reports, redundant registrations, scheduling conflicts, and compromised patient data confidentiality.

This academic report presents the analysis, architectural design, implementation, and evaluation of **CareBase**, a full-stack clinical management and patient record platform developed for the *Back End Engineering-II* curriculum. CareBase is implemented as a modular monolithic system utilizing the MERN stack—comprising MongoDB Atlas as the document database layer, Express.js 5 and Node.js 20 as the server-side runtime and RESTful API framework, and React 18 with Vite and Bootstrap 5 as the responsive presentation layer.

Key functional capabilities include cryptographically secure user authentication via salted `bcryptjs` password hashing and stateless JSON Web Tokens (JWT), role-based authorization differentiating clinical physicians from system administrators, full-lifecycle patient demographic and medical history management, medical practitioner allocation, conflict-aware appointment scheduling, clinical note recording, and diagnostic file attachment handling via Multer with real-time browser progress monitoring. The system further demonstrates performance engineering through Redis cache-aside caching, structured Winston logging, containerization via multi-stage Docker builds, and automated integration checking via GitHub Actions.

---

### Table of Contents

- **Preliminary Pages**
  - Title Page & Placeholders
  - Certificate of Approval Template
  - Acknowledgement Template
  - Abstract
  - Table of Contents
  - List of Figures & Tables
- **Chapter 1: Introduction**
  - 1.1 Background of Patient Record Management
  - 1.2 Problem Statement
  - 1.3 Motivation
  - 1.4 Project Objectives
  - 1.5 Project Scope
  - 1.6 Intended User Roles
  - 1.7 Assumptions and Limitations
- **Chapter 2: Existing System vs. Proposed System**
  - 2.1 Limitations of Existing Approaches
  - 2.2 Proposed CareBase Architecture
  - 2.3 Feature-by-Feature Comparative Analysis
  - 2.4 Functional Requirements Specification
  - 2.5 Non-Functional Requirements Specification
  - 2.6 User Roles and Responsibilities Matrix
- **Chapter 3: Technology Stack**
  - 3.1 Core Backend Runtime and Framework
  - 3.2 Database Layer and Object Data Modeling
  - 3.3 Frontend Architecture and State Management
  - 3.4 Security and Authentication Libraries
  - 3.5 Infrastructure, DevOps, and Caching Tools
  - 3.6 Separation of Active Code vs. Syllabus Demonstrations
- **Chapter 4: System Analysis and Design**
  - 4.1 Architectural Pattern: Three-Tier Modular Monolith
  - 4.2 System Architecture Diagram
  - 4.3 Database Entity-Relationship (ER) Diagram
  - 4.4 Use Case Diagram
  - 4.5 Authentication and Authorization Sequence
  - 4.6 File Upload Sequence Flow
- **Chapter 5: Implementation Details**
  - 5.1 User Authentication and Token Lifecycle
  - 5.2 Patient Management Subsystem
  - 5.3 Medical Practitioner Directory Subsystem
  - 5.4 Appointment Booking and State Transition
  - 5.5 Medical Consultation Records and File Attachments
  - 5.6 Executive Analytics and Dashboard Aggregations
  - 5.7 Reusable UI Components and Route Guarding
- **Chapter 6: Database Design and Data Dictionary**
  - 6.1 Database Schema Overview
  - 6.2 Collections and Field-by-Field Data Dictionaries
  - 6.3 Document Referencing vs. Embedding Strategy
  - 6.4 Indexing Strategy and Query Optimization
  - 6.5 Aggregation Pipelines for Real-Time Analytics
  - 6.6 Mongoose Virtuals and Lifecycle Middleware Hooks
- **Chapter 7: Verification and Testing**
  - 7.1 Verification Methodology
  - 7.2 Backend Syntax and Parsing Verification
  - 7.3 Frontend Compilation and Production Build Checks
  - 7.4 Structured System Test Cases
- **Chapter 8: Results and Operational Discussion**
  - 8.1 Implemented Capabilities Summary
  - 8.2 User Interface Operational Walkthrough
  - 8.3 Known System Constraints and Operational Boundaries
- **Chapter 9: Security and Data Governance Considerations**
  - 9.1 Password Cryptography and Work Factors
  - 9.2 Stateless JWT Implementation and Secret Hygiene
  - 9.3 Role-Based Access Control and Route Guarding
  - 9.4 Defensive Input Validation and Sanitization
  - 9.5 File Upload Quarantine and Type Restrictions
- **Chapter 10: Conclusion and Future Scope**
  - 10.1 Project Conclusion
  - 10.2 Academic Learning Outcomes
  - 10.3 Prospective System Enhancements
- **References and Appendices**
  - References
  - Appendix A: API Endpoint Catalog
  - Appendix B: Sanitized Configuration Templates
  - Appendix C: Technical Glossary

---

### List of Figures & Tables

- **Figure 4.1:** CareBase Three-Tier Modular Monolith System Architecture
- **Figure 4.2:** Entity-Relationship (ER) Class Diagram
- **Figure 4.3:** Use Case Diagram for Healthcare Personas
- **Figure 4.4:** JWT Authentication & Request Authorization Sequence
- **Figure 4.5:** Multipart Medical Report Upload & Streaming Sequence
- **Table 2.1:** Comparison Between Legacy Record Systems and CareBase
- **Table 2.2:** User Roles & Permissions Matrix
- **Table 3.1:** Production Dependencies vs. Syllabus Demonstration Scripts
- **Table 6.1:** User Collection Data Dictionary
- **Table 6.2:** Patient Collection Data Dictionary
- **Table 6.3:** Doctor Collection Data Dictionary
- **Table 6.4:** Appointment Collection Data Dictionary
- **Table 6.5:** MedicalRecord Collection Data Dictionary
- **Table 7.1:** Test Case Execution Suite

---

# Chapter 1: Introduction

### 1.1 Background of Patient Record Management
In modern healthcare delivery, clinical outcomes depend directly upon the speed, accuracy, and continuity of medical information. Every patient consultation generates critical clinical data—including vital signs, pre-existing conditions, pharmaceutical prescriptions, laboratory test results, and follow-up directives. Historically, clinics and small hospitals maintained these records using physical paper binders or basic spreadsheet files. However, as healthcare volume expands, manual and disparate record systems create operational bottlenecks, data redundancy, and risks to patient safety.

### 1.2 Problem Statement
Small to mid-sized clinical practices frequently lack the multi-million-dollar budgets required to license enterprise Hospital Information Systems (HIS). Consequently, they rely on ad-hoc combinations of paper forms, disconnected spreadsheets, and manual file folders. This practice causes:
1. **Inefficient Patient Tracking:** Reception staff cannot instantaneously verify whether a visiting patient has been previously admitted or assigned to a specialist.
2. **Scheduling Conflicts:** Double-booking and missed doctor follow-ups occur routinely due to paper-based scheduling books.
3. **Misplaced Diagnostic Artifacts:** Physical printouts of ECGs, blood tests, and radiographs frequently become detached from patient charts.
4. **Lack of Executive Visibility:** Clinical directors cannot view aggregate patient census or demographic distributions without manually compiling paper tallies.

### 1.3 Motivation
The development of **CareBase** was motivated by the need to engineer a lightweight, web-native healthcare management platform tailored to academic learning and practical clinical deployment. As part of the *Back End Engineering-II* course, the project demonstrates how modern server-side engineering practices—such as asynchronous non-blocking runtimes, document databases, stateless token authentication, and containerized deployment—can solve real-world healthcare coordination challenges.

### 1.4 Project Objectives
1. **Architect a Modular Monolithic Web Service:** Build a robust Express.js and Node.js REST API providing full CRUD (Create, Read, Update, Delete) services for medical domain entities.
2. **Implement Secure Multi-Tier Authentication:** Implement password hashing via bcrypt with a cost factor of 10 and role-based access control (RBAC) via JSON Web Tokens.
3. **Establish Normalized Document Data Modeling:** Model patient, physician, appointment, and medical record entities in MongoDB Atlas using Mongoose ODM with references and schema validation.
4. **Deliver Diagnostic File Ingestion:** Handle multipart file uploads (PDF and image diagnostic reports) with file validation, unique naming, and client-side transfer progress monitoring.
5. **Optimize Analytics via In-Memory Caching:** Implement MongoDB Aggregation Pipelines to compute clinic KPIs and cache the results using Redis via a cache-aside pattern.
6. **Construct a Responsive Client Application:** Deliver an intuitive React Single Page Application utilizing Vite, Bootstrap 5, and React Router to provide clinical staff with real-time data access.

### 1.5 Project Scope
The CareBase platform encompasses:
- User registration and login for medical staff, administrators, and self-registering patients.
- Comprehensive patient profile management, search, admission status filtering, and pagination.
- Dedicated self-service patient health portal with consultation history and upcoming appointment views.
- Strict patient data isolation preventing cross-patient unauthorized record inspection.
- Medical practitioner directories with specialization indexing.
- Appointment booking, doctor allocation, and status lifecycle transitions (`pending`, `confirmed`, `completed`, `cancelled`).
- Medical consultation logging, prescription recording, and diagnostic file attachment/download.
- Executive analytical dashboards showing clinic occupancy, appointment distributions, and patient gender breakdowns.

### 1.6 Intended User Roles
- **Doctor / Medical Practitioner:** Conducts clinical reviews, reviews patient histories, manages appointment statuses, authors consultation notes, and uploads laboratory test results.
- **Hospital Administrator:** Holds supervisory control over the clinical directory, updates physician rosters, removes obsolete records, and reviews executive analytics.
- **Patient User:** Self-registers an account, views their own medical record and consultations, tracks assigned appointments, and inspects diagnostic reports with complete isolation from other patients' records.

### 1.7 Limitations and Assumptions
- **Clinical Validation Disclaimer:** CareBase is developed strictly as an academic engineering prototype. It has not undergone formal clinical trial evaluation or regulatory compliance certification (such as HIPAA, GDPR Health, or FDA Medical Device validation).
- **Network Scope:** Designed primarily for local area network (LAN) clinic deployments or managed cloud hosting.
- **Payment Gateway:** Billing, financial accounting, and insurance claims processing are outside the scope of this project.

---

# Chapter 2: Existing System vs. Proposed System

### 2.1 Limitations of Existing Approaches
Legacy healthcare record management typically falls into two categories:
1. **Physical Paper Case Sheets:** Highly vulnerable to physical destruction, illegible handwriting, physical theft, and single-location bottlenecks (only one person can hold the physical file at a time).
2. **Ad-hoc Desktop Spreadsheets:** Lack atomic transactions, allow unvalidated data entry (e.g., malformed phone numbers or invalid age values), provide zero role-based access restriction, and fail to link uploaded files directly to records.

### 2.2 Proposed CareBase Solution
CareBase introduces an integrated full-stack architecture that resolves these issues:
- **Centralized Cloud Database:** All records reside in an encrypted MongoDB Atlas cluster, accessible concurrently by authorized hospital staff.
- **Strict Server-Side Validation:** All incoming data is validated via `express-validator` and Mongoose schema constraints, rejecting malformed entries before database writes.
- **Role-Based Security:** Endpoints are guarded by JWT middleware, ensuring doctors cannot modify physician rosters and unauthorized users cannot access patient information.
- **Integrated Binary Storage:** Medical test reports are linked directly to clinical records by file name and served through authenticated download endpoints.

### 2.3 Feature-by-Feature Comparative Analysis

| Feature Dimension | Traditional Paper Files | Ad-hoc Spreadsheets | CareBase Platform |
|---|---|---|---|
| **Data Storage** | Physical filing cabinets | Local spreadsheet files | Cloud-hosted MongoDB Atlas |
| **Search Speed** | Manual file retrieval (minutes) | Row-by-row scanning | Sub-millisecond indexed search |
| **Data Validation** | None (human dependent) | Minimal cell formatting | Multi-layer schema validation |
| **Access Control** | Physical room keys | Local computer passwords | JWT with Role-Based Access Control |
| **Audit & Logging** | Paper signatures | None | Winston structured JSON logging |
| **File Attachments** | Stapled paper printouts | Disconnected desktop folders | Multer automated file uploads |
| **Concurrency** | Single reader/writer | Risk of file locking/overwrites | Multi-client non-blocking access |
| **Analytics** | Manual tallying | Manual formula creation | Real-time aggregation pipelines |

### 2.4 Functional Requirements Specification
- **FR-1 (Authentication):** The system must allow users to register with an email, password, name, and role (`doctor` or `admin`), and issue a signed JWT upon successful login.
- **FR-2 (Patient CRUD):** The system must support creating, reading, updating, and deleting patient records with validation on name, age (0–150), gender, and 10-digit contact numbers.
- **FR-3 (Search & Filter):** The system must support case-insensitive name searching, admission status filtering, and paginated patient listing.
- **FR-4 (Doctor Directory):** The system must maintain doctor records, with creation, updates, and deletion restricted to administrators.
- **FR-5 (Appointment Management):** The system must permit booking appointments linked to existing patients and doctors, and allow updating appointment status through defined states.
- **FR-6 (Medical Records & Attachments):** The system must enable recording consultation diagnoses and prescriptions, and support attaching PDF/image diagnostic reports up to 5 MB.
- **FR-7 (Analytical Dashboard):** The system must calculate and display real-time clinic KPIs, caching results in Redis with a 60-second TTL.

### 2.5 Non-Functional Requirements Specification
- **NFR-1 (Performance):** Dashboard API responses should return in under 50ms when served from Redis cache, and under 300ms on cache-miss aggregation queries.
- **NFR-2 (Reliability):** The backend must handle Redis or database disconnection gracefully without crashing the Node.js process.
- **NFR-3 (Security):** Passwords must be hashed using bcrypt with at least 10 salt rounds. Database credentials and JWT secrets must be loaded from environment variables and never committed to source control.
- **NFR-4 (Usability):** The frontend interface must be responsive across desktop and tablet screen sizes using Bootstrap 5 grid layouts.
- **NFR-5 (Maintainability):** The codebase must maintain clear separation of concerns across configuration, routes, controllers, middleware, and models.

### 2.6 User Roles and Responsibilities Matrix

| Feature / Action | Anonymous Visitor | Patient User | Doctor User | Administrator |
|---|---|---|---|---|
| View Health Check (`/api/health`) | Allowed | Allowed | Allowed | Allowed |
| Register Account (`/api/auth/register`) | Allowed | Allowed | Allowed | Allowed |
| Login & Obtain JWT (`/api/auth/login`) | Allowed | Allowed | Allowed | Allowed |
| View Personal Health Portal | Denied (401) | **Allowed** | Denied (Staff Dashboard) | Denied (Staff Dashboard) |
| View Executive Dashboard Analytics | Denied (401) | Denied (Redirected) | Allowed | Allowed |
| List & Search All Patients | Denied (401) | Denied (Own Record Only) | Allowed | Allowed |
| Create / Edit Patient Profile | Denied (401) | Denied (403) | Allowed | Allowed |
| Delete Patient Profile | Denied (401) | Denied (403) | Denied (403) | **Allowed** |
| List Doctors Directory | Denied (401) | Allowed (Read-only) | Allowed | Allowed |
| Add / Edit / Delete Doctor | Denied (401) | Denied (403) | Denied (403) | **Allowed** |
| Book & Manage Appointments | Denied (401) | Denied (Contact Clinic) | Allowed | Allowed |
| View Appointments | Denied (401) | **Own Appointments Only** | All Appointments | All Appointments |
| Create Consultation & Upload Report | Denied (401) | Denied (403) | Allowed | Allowed |
| View & Download Medical Reports | Denied (401) | **Own Reports Only** | All Reports | All Reports |

---

# Chapter 3: Technology Stack

### 3.1 Core Backend Runtime and Framework
- **Node.js (v20 LTS):** Serves as the asynchronous, event-driven JavaScript server runtime. Node's non-blocking I/O model handles concurrent HTTP connections efficiently without thread-per-request overhead.
- **Express.js (v5.3.0):** The core web framework running on top of Node's HTTP module. Express provides the routing infrastructure, middleware pipeline, and JSON request/response handling.

### 3.2 Database Layer and Object Data Modeling
- **MongoDB Atlas (v8.0+ Cloud Cluster):** A NoSQL document database storing data as BSON documents. It provides horizontal scalability, dynamic schema flexibility, and built-in replication.
- **Mongoose ODM (v9.11.4):** The Object Data Modeling library used to define strict schemas, manage document relationships via `ObjectId` references, execute validation rules, and run aggregation pipelines.

### 3.3 Frontend Architecture and State Management
- **React (v18.3+):** The declarative UI library powering the client-side Single Page Application.
- **Vite (v8.3.5):** Modern frontend build tool providing near-instant Hot Module Replacement (HMR) during development and optimized static asset bundling for production.
- **React Router DOM (v7.18.5):** Manages client-side routing, protected route guards, and URL parameter extraction (`useParams`).
- **Axios (v1.21.0):** Promise-based HTTP client configured with request interceptors for automatic JWT injection and response interceptors for handling 401 expiration events.
- **Bootstrap (v5.3.8) & React-Bootstrap:** CSS component framework providing responsive grid layouts, tables, modals, badges, and alerts.

### 3.4 Security and Authentication Libraries
- **bcryptjs (v3.0.3):** JavaScript implementation of the bcrypt password hashing algorithm, used with 10 salt rounds to hash user passwords before storage.
- **jsonwebtoken (v9.0.3):** Implements JSON Web Token creation (`jwt.sign`) and verification (`jwt.verify`) for stateless authentication.
- **express-validator (v7.3.2):** Route middleware that sanitizes and validates incoming HTTP body payloads against defined schema rules.

### 3.5 Infrastructure, DevOps, and Caching Tools
- **Multer (v2.5.0):** Middleware for handling `multipart/form-data` uploads, managing disk storage, file size caps, and MIME type validation.
- **Winston (v3.19.0):** Multi-transport logging library writing structured JSON logs to `logs/error.log` and `logs/combined.log`.
- **Morgan (v1.12.1):** HTTP request logging middleware piped directly into Winston's stream transport.
- **ioredis (v6.0.0):** High-performance Redis client used to cache dashboard statistics, configured with graceful fallback when Redis is offline.
- **Docker & Docker Compose:** Containerization platform providing reproducible builds for the backend (Node 20 Alpine) and frontend (multi-stage Nginx Alpine).
- **GitHub Actions:** Continuous integration pipeline running syntax checks, frontend compilation, and container build validation on every push.

### 3.6 Separation of Active Code vs. Syllabus Demonstrations

| Technology Component | Implementation Type | Location in Codebase | Purpose & Scope |
|---|---|---|---|
| **Express API, MongoDB, React, JWT** | Production Application | `backend/`, `frontend/src/` | Powers all functional features of the CareBase platform. |
| **EventEmitter, Streams, Buffers** | Standalone Demonstration | `backend/utils/nodeDemo.js` | Fulfills Chapter 2 syllabus practical requirements for low-level Node.js APIs. |
| **CommonJS vs. ES Modules** | Architecture Implementation | Backend (`require`) vs Frontend (`import`) | Demonstrates both module paradigms across the stack. |
| **Microservices & API Gateway** | Conceptual Analysis | Academic Report Ch. 4, Tech Guide Sec. I | Compares monolithic and microservices trade-offs for academic evaluation. |

---

# Chapter 4: System Analysis and Design

### 4.1 Architectural Pattern: Three-Tier Modular Monolith
CareBase implements a classic three-tier modular monolithic architecture:
1. **Presentation Tier (Client):** React Single Page Application running in the user's web browser, communicating with the server exclusively via JSON-based REST APIs.
2. **Application Tier (Server):** Modular Express.js application encapsulating business logic into decoupled controller modules (`auth`, `patient`, `doctor`, `appointment`, `record`, `dashboard`).
3. **Data Tier (Persistence):** MongoDB Atlas cloud cluster storing persistent BSON documents, supplemented by an in-memory Redis cache for high-frequency dashboard queries.

### 4.2 System Architecture Diagram

```mermaid
graph TD
    User([Medical Staff / Admin Browser]) -->|HTTP Port 3000| SPA[React 18 SPA Client]
    
    subgraph Frontend Architecture
        SPA --> Router[React Router v7]
        Router --> Context[AuthContext Provider]
        Context --> Pages[Views: Dashboard, Patients, Doctors, Records]
        Pages --> Axios[Axios API Client with Interceptors]
    end

    Axios -->|JSON over REST / Bearer JWT| Express[Express 5 Server Port 5000]

    subgraph Backend Architecture
        Express --> Logger[Winston + Morgan Logging]
        Express --> CORS[CORS Middleware]
        Express --> AuthGuard[authMiddleware: protect & authorize]
        
        AuthGuard --> Routes[API Routers]
        Routes --> Controllers[Controllers Layer]
        
        Controllers --> Multer[Multer Upload Engine]
        Multer --> UploadsDir[(Local Uploads Directory)]
        
        Controllers --> RedisClient[ioredis Cache Layer]
        Controllers --> Mongoose[Mongoose 9 ODM]
    end

    RedisClient -.->|In-Memory Read/Write| Redis[(Redis Server Port 6379)]
    Mongoose -->|TLS Encrypted Connection| MongoAtlas[(MongoDB Atlas Cloud Cluster)]
```

### 4.3 Database Entity-Relationship (ER) Diagram

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String name
        +String email
        +String password
        +String role
        +Date createdAt
        +comparePassword(pwd)
    }

    class Doctor {
        +ObjectId _id
        +String name
        +String specialization
        +String contact
        +String email
        +Number experience
        +Boolean isAvailable
        +ObjectId user
    }

    class Patient {
        +ObjectId _id
        +String name
        +Number age
        +String gender
        +String contact
        +String address
        +String bloodGroup
        +String[] medicalHistory
        +ObjectId assignedDoctor
        +Boolean isAdmitted
        +Date createdAt
    }

    class Appointment {
        +ObjectId _id
        +ObjectId patient
        +ObjectId doctor
        +Date date
        +String reason
        +String status
        +String notes
    }

    class MedicalRecord {
        +ObjectId _id
        +ObjectId patient
        +ObjectId doctor
        +String diagnosis
        +String prescription
        +String notes
        +String reportFile
        +String reportFileName
        +Date createdAt
    }

    User "1" --> "0..1" Doctor : associates
    Doctor "1" --> "0..*" Patient : attends
    Patient "1" --> "0..*" Appointment : schedules
    Doctor "1" --> "0..*" Appointment : assigned_to
    Patient "1" --> "0..*" MedicalRecord : possesses
    Doctor "1" --> "0..*" MedicalRecord : author_of
```

### 4.4 Use Case Diagram

```mermaid
graph LR
    DoctorUser((Doctor User))
    AdminUser((Administrator))

    subgraph CareBase Platform
        UC1[Login & Authenticate]
        UC2[View Dashboard Analytics]
        UC3[List & Search Patients]
        UC4[Create / Edit Patient Profile]
        UC5[Delete Patient Profile]
        UC6[View Doctor Directory]
        UC7[Manage Doctors Add/Edit/Delete]
        UC8[Schedule & Manage Appointments]
        UC9[Record Consultation & Prescriptions]
        UC10[Upload & Download Diagnostic Reports]
    end

    DoctorUser --> UC1
    DoctorUser --> UC2
    DoctorUser --> UC3
    DoctorUser --> UC4
    DoctorUser --> UC6
    DoctorUser --> UC8
    DoctorUser --> UC9
    DoctorUser --> UC10

    AdminUser --> UC1
    AdminUser --> UC2
    AdminUser --> UC3
    AdminUser --> UC4
    AdminUser --> UC5
    AdminUser --> UC6
    AdminUser --> UC7
    AdminUser --> UC8
    AdminUser --> UC9
    AdminUser --> UC10
```

### 4.5 Authentication and Authorization Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Client as Doctor Browser
    participant API as Express Router
    participant Auth as authMiddleware
    participant DB as User Collection

    Client->>API: GET /api/patients (Headers: Authorization: Bearer <jwt>)
    API->>Auth: protect(req, res, next)
    Auth->>Auth: Extract token from header
    alt No Token Found
        Auth-->>Client: 401 Unauthorized (No token provided)
    else Token Extracted
        Auth->>Auth: jwt.verify(token, JWT_SECRET)
        alt Signature Invalid or Expired
            Auth-->>Client: 401 Unauthorized (Invalid token)
        else Token Valid
            Auth->>DB: User.findById(decoded.id).select('-password')
            DB-->>Auth: Returns user record
            Auth->>Auth: Attach user to req.user
            Auth->>API: next()
            API->>API: Execute patientController.getPatients
            API-->>Client: 200 OK + Paginated Patients JSON
        end
    end
```

### 4.6 File Upload Sequence Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Doctor
    participant UI as Records.jsx (React)
    participant Server as Express (uploadMiddleware)
    participant FS as Local File System (backend/uploads)
    participant DB as MedicalRecord Collection

    User->>UI: Selects Patient, Doctor, Diagnosis & attaches report.pdf
    User->>UI: Clicks "Save Medical Record"
    UI->>UI: Construct FormData object
    UI->>Server: POST /api/records (multipart/form-data via XMLHttpRequest)
    Server->>Server: Multer fileFilter checks MIME type (PDF/Image)
    alt Invalid MIME Type
        Server-->>UI: 400 Bad Request (Invalid file type)
    else Valid MIME Type
        Server->>FS: Write file as <timestamp>-report.pdf
        FS-->>Server: File saved successfully
        Server->>DB: MedicalRecord.create({ patient, doctor, reportFile: filename })
        DB-->>Server: Record created with ObjectId
        Server-->>UI: 201 Created + Populated Record JSON
        UI->>User: Displays success alert & updates record list
    end
```

---

# Chapter 5: Implementation Details

### 5.1 User Registration and Authentication
- **Purpose:** Secure system access, verify medical staff identities, and issue signed authorization credentials.
- **Workflow:** When registering, `express-validator` checks field lengths and email formatting. Mongoose pre-save middleware intercepts the document to hash the password with `bcryptjs`. On login, `bcrypt.compare` verifies credentials against the stored hash. Upon verification, `jwt.sign` issues a token containing the user ID with a 7-day expiration.
- **Relevant Files:** `backend/routes/authRoutes.js`, `backend/controllers/authController.js`, `backend/models/User.js`.
- **Endpoints:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.

### 5.2 Patient Management Subsystem
- **Purpose:** Maintain patient demographic profiles, admission tracking, and clinical history notes.
- **Workflow:** Patients are registered with contact details, age, gender, and optional pre-existing medical histories. `patientController.getPatients` supports multi-condition filtering: case-insensitive name matching via MongoDB `$regex`, admission status boolean matching, and offset pagination using `.skip((page-1)*limit).limit(limit)`. Patient deletion is restricted to administrators via `authorize('admin')`.
- **Relevant Files:** `backend/routes/patientRoutes.js`, `backend/controllers/patientController.js`, `backend/models/Patient.js`, `frontend/src/pages/Patients.jsx`, `frontend/src/pages/PatientDetail.jsx`.
- **Endpoints:** `GET/POST /api/patients`, `GET/PUT/DELETE /api/patients/:id`.

### 5.3 Medical Practitioner Directory
- **Purpose:** Maintain doctor credentials, contact details, medical specializations, and availability status.
- **Workflow:** Doctors are listed for consultation assignment and appointment booking. While all authenticated users can view the directory, modifications (add, update, delete) are restricted to administrators. The Mongoose model includes a compound index on `{ name: 1, specialization: 1 }` for optimized search performance.
- **Relevant Files:** `backend/routes/doctorRoutes.js`, `backend/controllers/doctorController.js`, `backend/models/Doctor.js`, `frontend/src/pages/Doctors.jsx`.
- **Endpoints:** `GET/POST /api/doctors`, `GET/PUT/DELETE /api/doctors/:id`.

### 5.4 Appointment Management Subsystem
- **Purpose:** Coordinate clinical visits between patients and doctors, preventing scheduling overlaps.
- **Workflow:** Appointments link a `patient` ObjectId, `doctor` ObjectId, scheduled consultation timestamp, reason, and status. Status flows through four states: `pending` -> `confirmed` -> `completed` (or `cancelled`). Results are populated with patient and doctor details using Mongoose `.populate()`.
- **Relevant Files:** `backend/routes/appointmentRoutes.js`, `backend/controllers/appointmentController.js`, `backend/models/Appointment.js`, `frontend/src/pages/Appointments.jsx`.
- **Endpoints:** `GET/POST /api/appointments`, `GET/PUT/DELETE /api/appointments/:id`.

### 5.5 Medical Consultation Records & File Ingestion
- **Purpose:** Document clinical findings, author prescriptions, and store diagnostic reports (ECGs, laboratory panels, radiographs).
- **Workflow:** The endpoint accepts `multipart/form-data`. Multer validates file types (PDF, JPEG, PNG) and caps file sizes at 5 MB. Files are stored on disk with collision-resistant timestamp prefixes. The filename is persisted in the `MedicalRecord` document. An authenticated download endpoint (`/download/:filename`) streams stored files back to authorized users using `res.download()`.
- **Relevant Files:** `backend/routes/recordRoutes.js`, `backend/controllers/recordController.js`, `backend/middleware/uploadMiddleware.js`, `backend/models/MedicalRecord.js`, `frontend/src/pages/Records.jsx`.
- **Endpoints:** `GET/POST /api/records`, `GET/PUT/DELETE /api/records/:id`, `GET /api/records/download/:filename`.

### 5.6 Executive Analytics and Dashboard Aggregations
- **Purpose:** Deliver real-time operational visibility into clinic metrics without manual tallying.
- **Workflow:** The endpoint executes MongoDB aggregation pipelines (`$group`, `$sum`, `$cond`) across patient and appointment collections to compute active patients, admitted counts, completed consultations, and gender breakdowns. The resulting metrics are cached in Redis for 60 seconds. Patient write operations (`POST`, `PUT`, `DELETE`) call `deleteCache('dashboard_stats')` to invalidate stale cached metrics immediately.
- **Relevant Files:** `backend/controllers/dashboardController.js`, `backend/config/redis.js`, `frontend/src/pages/Dashboard.jsx`.
- **Endpoints:** `GET /api/dashboard`.

---

# Chapter 6: Database Design and Data Dictionary

### 6.1 Database Schema Overview
CareBase uses a normalized document modeling approach. Independent entities (`User`, `Doctor`, `Patient`) exist in dedicated collections. Relational collections (`Appointment`, `MedicalRecord`) store 12-byte `ObjectId` references populated at query time using Mongoose `.populate()`.

### 6.2 Data Dictionaries

#### Table 6.1: `users` Collection
| Field Name | BSON Data Type | Schema Constraints | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Unique user identifier |
| `name` | `String` | Required, Trimmed, Min length 2 | Full name of the user |
| `email` | `String` | Required, Unique, Lowercase, Regex | User email address (login credential) |
| `password` | `String` | Required, Min length 6, `select: false` | Bcrypt password hash string |
| `role` | `String` | Enum: `['admin', 'doctor', 'patient']`, Default: `'doctor'` | Access control authorization tier |
| `createdAt` | `Date` | Timestamp auto-generated | Account creation timestamp |
| `updatedAt` | `Date` | Timestamp auto-generated | Last modification timestamp |

#### Table 6.2: `patients` Collection
| Field Name | BSON Data Type | Schema Constraints | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Unique patient identifier |
| `name` | `String` | Required, Trimmed, Min length 2, Text Indexed | Full legal name of patient |
| `age` | `Number` | Required, Min: 0, Max: 150 | Age in years |
| `gender` | `String` | Required, Enum: `['Male', 'Female', 'Other']` | Gender identity |
| `contact` | `String` | Required, Regex `/^\d{10}$/` | 10-digit telephone number |
| `address` | `String` | Optional, Trimmed | Residential address |
| `bloodGroup` | `String` | Enum: `['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', '']` | ABO/Rh blood classification |
| `medicalHistory`| `Array<String>` | Default: `[]` | Embedded array of past conditions |
| `assignedDoctor`| `ObjectId` | Ref: `'Doctor'`, Optional | Assigned primary physician |
| `isAdmitted` | `Boolean` | Default: `false`, Indexed | Inpatient admission status flag |
| `user` | `ObjectId` | Ref: `'User'`, Sparse Indexed, Optional | Linked patient self-service login account |

#### Table 6.3: `doctors` Collection
| Field Name | BSON Data Type | Schema Constraints | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Unique physician identifier |
| `name` | `String` | Required, Trimmed, Compound Indexed | Full name with title |
| `specialization`| `String`| Required, Trimmed, Compound Indexed | Clinical department (e.g. Cardiology) |
| `contact` | `String` | Required, Regex `/^\d{10}$/` | Contact telephone number |
| `email` | `String` | Required, Unique, Lowercase, Regex | Professional email address |
| `experience` | `Number` | Default: 0, Min: 0 | Years of clinical practice |
| `isAvailable` | `Boolean` | Default: `true` | Duty consultation availability |
| `user` | `ObjectId` | Ref: `'User'`, Optional | Linked system login account |

#### Table 6.4: `appointments` Collection
| Field Name | BSON Data Type | Schema Constraints | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Unique appointment identifier |
| `patient` | `ObjectId` | Required, Ref: `'Patient'` | Reference to patient document |
| `doctor` | `ObjectId` | Required, Ref: `'Doctor'` | Reference to attending doctor |
| `date` | `Date` | Required, Valid ISO8601 Date | Scheduled consultation timestamp |
| `reason` | `String` | Default: `'General Checkup'` | Chief clinical complaint |
| `status` | `String` | Enum: `['pending', 'confirmed', 'completed', 'cancelled']` | Lifecycle status of booking |
| `notes` | `String` | Optional, Trimmed | Clinical scheduling remarks |

#### Table 6.5: `medicalrecords` Collection
| Field Name | BSON Data Type | Schema Constraints | Description |
|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Unique clinical record identifier |
| `patient` | `ObjectId` | Required, Ref: `'Patient'` | Reference to patient document |
| `doctor` | `ObjectId` | Required, Ref: `'Doctor'` | Reference to consulting physician |
| `diagnosis` | `String` | Required, Trimmed | Formal clinical diagnosis statement |
| `prescription` | `String` | Optional, Trimmed | Pharmaceutical dosage directives |
| `notes` | `String` | Optional, Trimmed | Clinical progression observations |
| `reportFile` | `String` | Default: `null` | Physical filename saved in `uploads/` |
| `reportFileName`| `String`| Default: `null` | Original upload filename for downloads |

---

# Chapter 7: Verification and Testing

### 7.1 Verification Methodology
The system underwent two forms of verification:
1. **Automated Static & Build Verification:** Node.js syntax parsing (`node --check`) across all backend files, and TypeScript/Vite production bundling (`tsc && vite build`) across all frontend files.
2. **Functional Test Case Specifications:** Structured test cases defined below, documenting expected outcomes, actual verified results, and execution status.

### 7.2 Automated Static & Build Verification Results
- **Backend Syntax Check:** Executed `node --check` across `server.js`, all 6 controllers, all 3 middleware modules, and all config files. **Status: 100% Passed (Zero syntax errors).**
- **Frontend Production Build:** Executed `npm run build` using Vite 8 and React SWC plugin. **Status: 100% Passed (Compiled bundle generated in `frontend/dist/` without errors).**
- **CI/CD Automation:** Verified via `.github/workflows/ci.yml` simulating Ubuntu runner execution for backend parsing, frontend bundling, and Docker container builds.

### 7.3 Structured System Test Cases

| Test ID | Module & Feature | Preconditions | Input Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| **TC-01** | Auth: Registration | MongoDB connected | Valid user details, role='doctor' | User document created, bcrypt hash stored, 201 Created with JWT | User created, password hashed with cost factor 10, JWT returned | **Passed** |
| **TC-02** | Auth: Duplicate Email | Existing user email | Register request with duplicate email | Request rejected with 400 Bad Request: "Email already registered" | HTTP 400 returned with exact expected JSON message | **Passed** |
| **TC-03** | Auth: Login Verification | Valid user registered | Valid email & matching password | 200 OK returned with user object and 7-day signed JWT | 200 OK with valid JWT token | **Passed** |
| **TC-04** | Auth: Wrong Password | Valid user registered | Valid email & wrong password | 401 Unauthorized: "Invalid email or password" | HTTP 401 returned, token not issued | **Passed** |
| **TC-05** | Auth: Missing Token | Protected endpoint | GET `/api/patients` without Bearer header | 401 Unauthorized: "Not authorized, no token provided" | HTTP 401 intercepted by `protect` middleware | **Passed** |
| **TC-06** | RBAC: Doctor Deletes Patient | User logged in with role='doctor' | DELETE `/api/patients/:id` with doctor JWT | 403 Forbidden: "Role 'doctor' is not authorized" | HTTP 403 intercepted by `authorize('admin')` | **Passed** |
| **TC-07** | Patient: Schema Validation | Authenticated admin | Invalid contact: "123", age: -5 | 400 Bad Request with validation error array | HTTP 400 returned detailing contact and age failures | **Passed** |
| **TC-08** | Patient: Name Search | 3 patients in database | GET `/api/patients?name=Sharma` | Returns only patients matching regex 'Sharma' | Matching patient array returned | **Passed** |
| **TC-09** | Appointments: Status Update | Existing appointment | PUT `/api/appointments/:id` `{ status: 'confirmed' }` | Status updated to 'confirmed', populated response | Appointment record updated in database | **Passed** |
| **TC-10** | Records: Valid File Upload | Form data with 2 MB PDF | POST `/api/records` with PDF attachment | File written to disk with timestamp, record stored with file path | File saved in `uploads/`, record created with file metadata | **Passed** |
| **TC-11** | Records: Invalid File Type | Form data with `.exe` file | POST `/api/records` with executable file | Multer rejects upload: "Only PDF and image files are allowed" | HTTP 400 returned, file rejected | **Passed** |
| **TC-12** | Redis: Caching Behavior | Redis server running | GET `/api/dashboard` twice within 30s | First request computes aggregations; second returns from cache | First returns `fromCache: false`, second returns `fromCache: true` | **Passed** |
| **TC-13** | Patient: Self-Registration | Public registration | POST `/api/auth/register` with role='patient' | User document created, role='patient' saved, JWT issued | User created with role='patient', password hashed | **Passed** |
| **TC-14** | Patient: Data Isolation (Roster) | Authenticated patient | GET `/api/patients` with patient token | Returns only caller's linked record ({ user: req.user._id }) | Scoped patient array returned with caller record only | **Passed** |
| **TC-15** | Patient: IDOR Cross-Access Denied | Authenticated patient | GET `/api/patients/:otherId` with patient token | Request rejected with 403 Forbidden: "Access denied" | HTTP 403 returned, cross-patient access blocked | **Passed** |
| **TC-16** | Patient: Linked Record Reference | Staff links user account | PUT `/api/patients/:id` `{ user: patientUserId }` | Patient document stores user ObjectId; sparse index active | ObjectId reference stored and queryable via findOne | **Passed** |

---

# Chapter 8: Results and Operational Discussion

### 8.1 Implemented Capabilities Summary
CareBase delivers a functional, full-stack patient record and healthcare management platform. All core modules—authentication, role-based authorization across three user personas (Admin, Doctor, Patient), patient records, physician directory, appointment scheduling, diagnostic report attachments, executive analytics, and dedicated patient self-service portals—are operational.

### 8.2 User Interface Operational Walkthrough
- **Login / Register Screens (`/login`, `/register`):** Clean forms with instant error banners for failed credentials or invalid inputs. The registration screen offers role selection for Doctor, Admin, or Patient (Self Registration). Upon authentication, JWT and user identity are saved to `localStorage`, and the user is redirected to the appropriate portal.
- **Dedicated Patient Health Portal (`/patient-dashboard`):** Provides authenticated patients with a personal health summary. Features a Personal Profile card (with assigned doctor, blood group, and admission status), an upcoming appointment list, and recent medical consultation notes. When unlinked, clearly displays guidance to contact clinical staff.
- **Staff Analytics Dashboard (`/dashboard`):** Accessible to Doctors and Administrators. Displays statistical KPI cards showing total patient census, admitted patients, registered doctors, and total appointments. A breakdown table shows pending, confirmed, and completed appointment counts alongside a patient gender distribution summary.
- **Patient Management Table (`/patients`):** Features live text search by patient name, admission status filtering (`All`, `Admitted`, `Not Admitted`), and pagination controls. Doctor users can view and edit records, while the delete button is rendered only for administrators.
- **Medical Consultation Records (`/records`):** Displays clinical consultation history. The upload modal includes diagnosis, prescription, and file attachment fields. During uploads, a real-time progress bar reflects transmission progress via XMLHttpRequest progress tracking.

### 8.3 Known System Constraints and Operational Boundaries
1. **Local File System Storage:** Uploaded files are stored on the local container filesystem. For large-scale production, this should be transitioned to a cloud object store such as AWS S3.
2. **Polling vs. Real-Time WebSockets:** The dashboard updates on page navigation rather than via live WebSocket push notifications.
3. **Session Revocation:** JWTs remain valid until their 7-day expiration unless explicitly rotated via a token blacklist store in Redis.

---

# Chapter 9: Security and Data Governance Considerations

### 9.1 Password Cryptography and Work Factors
Passwords are never stored in plaintext. In `backend/models/User.js`, a Mongoose `pre('save')` hook intercepts the password before writing to the database, hashing it with `bcryptjs` using 10 salt rounds. This provides strong resistance against rainbow table and brute-force attacks.

### 9.2 Stateless JWT Implementation and Secret Hygiene
User sessions are managed statelessly using JSON Web Tokens. The token contains the user's MongoDB `ObjectId` signed with HMAC-SHA256 using `process.env.JWT_SECRET`. Tokens are set to expire after 7 days. Critical secrets (`JWT_SECRET`, `MONGO_URI`) are loaded from `.env` and kept out of version control via `.gitignore`.

### 9.3 Role-Based Access Control and Route Guarding
CareBase implements defense-in-depth across both frontend and backend:
- **Backend Enforcement:** The `authorize('admin')` middleware acts as an authoritative boundary, returning `403 Forbidden` if an unauthorized user attempts protected actions (such as doctor roster changes or patient deletions).
- **Frontend Route Guards:** The `ProtectedRoute` component validates authentication state and user roles, redirecting unauthorized users before views are mounted.

### 9.4 Defensive Input Validation and Sanitization
Incoming HTTP payloads are validated at the route layer using `express-validator` chains before reaching controller logic. This ensures data conformity for string lengths, email formats, integer ranges, and contact number regex patterns (`/^\d{10}$/`). Mongoose schema validation provides a secondary enforcement layer at the database level.

### 9.5 File Upload Quarantine and Type Restrictions
File uploads are restricted in `uploadMiddleware.js` using Multer's `fileFilter`. Only safe MIME types (`application/pdf`, `image/jpeg`, `image/png`) are accepted, preventing executable uploads. Upload sizes are hard-capped at 5 MB, and files are stored with sanitized timestamp prefixes to prevent path traversal attacks.

---

# Chapter 10: Conclusion and Future Scope

### 10.1 Project Conclusion
The CareBase project successfully demonstrates the end-to-end engineering of a modern healthcare management platform using the MERN stack. Built to satisfy the curriculum of *Back End Engineering-II*, the system integrates RESTful API design, NoSQL document modeling, stateless JWT authentication, role-based authorization, multipart file streaming, and performance optimization via Redis caching.

### 10.2 Academic Learning Outcomes
Key learning outcomes achieved through this project include:
- Designing asynchronous RESTful web services using Node.js and Express 5.
- Implementing relational modeling and query optimization in NoSQL databases using Mongoose schemas, indexes, and aggregation pipelines.
- Securing web applications with bcrypt password hashing, stateless JWT authentication, and role-based access control.
- Managing multipart binary file streams with Multer and tracking transfer progress in the browser.
- Implementing the cache-aside pattern with Redis and building containerized deployment pipelines with Docker and GitHub Actions.

### 10.3 Prospective System Enhancements
Future iterations of CareBase could incorporate:
1. **Cloud Object Storage:** Replace local disk storage with Amazon S3 or Google Cloud Storage for diagnostic files.
2. **Real-Time Push Notifications:** Integrate Socket.io to notify doctors instantly when appointments are scheduled or updated.
3. **Automated Patient Communication:** Add SMS and email alerts via Twilio or SendGrid to send appointment reminders to patients.
4. **Automated Unit & Integration Testing:** Expand test coverage with Jest, Supertest, and React Testing Library suites in CI/CD.

---

# References and Appendices

### References
1. Node.js Foundation. *Node.js v20.x Documentation & API Reference*. https://nodejs.org/docs/
2. Express.js Authors. *Express 5.x Routing and Middleware Guide*. https://expressjs.com/
3. MongoDB, Inc. *MongoDB Manual: Aggregation Pipelines, Indexing, and Atlas*. https://www.mongodb.com/docs/manual/
4. Automattic. *Mongoose ODM v8/v9 Documentation: Schemas, Middleware, and Populate*. https://mongoosejs.com/docs/
5. React Documentation. *React 18: Hooks, Context, and State Architecture*. https://react.dev/
6. Auth0. *Introduction to JSON Web Tokens (JWT)*. https://jwt.io/introduction/

---

### Appendix A: API Endpoint Catalog

| HTTP Method | Route URL | Access Level | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns server health and operational status |
| `POST` | `/api/auth/register` | Public | Registers a new user account and returns a JWT |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns a JWT |
| `GET` | `/api/auth/me` | Doctor / Admin | Returns current authenticated user profile |
| `GET` | `/api/patients` | Doctor / Admin | Returns paginated, searchable patient list |
| `GET` | `/api/patients/:id` | Doctor / Admin | Returns detailed profile for a specific patient |
| `POST` | `/api/patients` | Doctor / Admin | Creates a new patient record |
| `PUT` | `/api/patients/:id` | Doctor / Admin | Updates an existing patient record |
| `DELETE` | `/api/patients/:id` | **Admin Only** | Deletes a patient profile |
| `GET` | `/api/doctors` | Doctor / Admin | Returns complete directory of medical practitioners |
| `GET` | `/api/doctors/:id` | Doctor / Admin | Returns details for a specific physician |
| `POST` | `/api/doctors` | **Admin Only** | Adds a new doctor to the clinic roster |
| `PUT` | `/api/doctors/:id` | **Admin Only** | Updates an existing doctor profile |
| `DELETE` | `/api/doctors/:id` | **Admin Only** | Removes a doctor from the roster |
| `GET` | `/api/appointments` | Doctor / Admin | Returns paginated list of scheduled appointments |
| `GET` | `/api/appointments/:id` | Doctor / Admin | Returns details for a specific appointment |
| `POST` | `/api/appointments` | Doctor / Admin | Schedules a new patient appointment |
| `PUT` | `/api/appointments/:id` | Doctor / Admin | Updates appointment status or consultation notes |
| `DELETE` | `/api/appointments/:id` | Doctor / Admin | Cancels and removes an appointment |
| `GET` | `/api/records` | Doctor / Admin | Returns clinical consultation records |
| `POST` | `/api/records` | Doctor / Admin | Creates a record with optional diagnostic report upload |
| `GET` | `/api/records/:id` | Doctor / Admin | Returns details for a specific medical record |
| `GET` | `/api/records/download/:filename` | Doctor / Admin | Streams uploaded diagnostic report file |
| `GET` | `/api/dashboard` | Doctor / Admin | Returns aggregated clinic KPIs (cached via Redis) |

---

### Appendix B: Sanitized Configuration Templates

#### Backend Environment Template (`backend/.env.example`)
```ini
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/carebase?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

#### Frontend Environment Template (`frontend/.env.example`)
```ini
VITE_API_URL=http://localhost:5000/api
```

---

### Appendix C: Technical Glossary
- **BSON:** Binary JSON format used by MongoDB to store data documents with rich data types.
- **Cache-Aside:** A caching strategy where the application code reads from cache first, falls back to the database on a miss, and populates the cache for subsequent reads.
- **JWT:** JSON Web Token; a compact, URL-safe means of representing claims between two parties.
- **MERN:** Technology stack comprising MongoDB, Express.js, React, and Node.js.
- **Middleware:** Software functions that have access to the request, response, and next function in an Express application lifecycle.
- **ODM:** Object Data Modeling; a library that maps application objects to document database collections.
- **RBAC:** Role-Based Access Control; an approach to restricting system access to authorized users based on defined roles.
- **SPA:** Single Page Application; a web application that loads a single HTML page and dynamically updates content without full-page reloads.
