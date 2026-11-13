# CareBase — Architecture and Data Flow Specification

**Project:** CareBase – Patient Record and Healthcare Management System  
**Course:** Back End Engineering-II (CS302 / BE-II)  
**Architecture Style:** Monolithic MERN (Model-View-Controller on Express, Component-Based on React) with Selective Caching (Redis)

---

## 1. High-Level System Architecture

CareBase is structured as a classical three-tier web application adhering to a clean separation of concerns:

```mermaid
graph TD
    subgraph Client Tier [Frontend - React SPA]
        UI[React 18 Component Tree]
        State[AuthContext / Reducer]
        AxiosClient[Axios API Client + Interceptor]
        UI --> State
        UI --> AxiosClient
    end

    subgraph Application Tier [Backend - Express Server]
        HTTP[Port 5000 / HTTP Server]
        MorganWinston[Morgan / Winston Logging]
        CORSParser[CORS & Body Parser Middleware]
        AuthGuard[JWT Auth Guard - protect & authorize]
        Routers[Express Modular Routers]
        Controllers[Business Logic Controllers]
        MulterEng[Multer Disk Storage Engine]

        HTTP --> MorganWinston
        MorganWinston --> CORSParser
        CORSParser --> Routers
        Routers --> AuthGuard
        AuthGuard --> Controllers
        Routers --> MulterEng
        MulterEng --> Controllers
    end

    subgraph Data & Storage Tier [Cloud & In-Memory Storage]
        Atlas[(MongoDB Atlas Cloud Cluster)]
        RedisCache[(Redis In-Memory Key-Value Store)]
        DiskUploads[Local Uploads Directory - /uploads]

        Controllers --> Atlas
        Controllers -.->|Cache-Aside (60s TTL)| RedisCache
        MulterEng --> DiskUploads
    end

    AxiosClient -->|HTTP / JSON with Bearer JWT| HTTP
```

---

## 2. Authentication & Session Lifecycle

CareBase implements stateless authentication using JSON Web Tokens (JWT) signed with HMAC-SHA256:

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Admin / Doctor / Patient)
    participant Client as React SPA (Vite / Port 3000)
    participant Server as Express Server (Port 5000)
    participant DB as MongoDB Atlas

    User->>Client: Enters credentials on /login
    Client->>Server: POST /api/auth/login { email, password }
    Server->>DB: User.findOne({ email }).select('+password')
    DB-->>Server: User document (with bcrypt hash)
    Server->>Server: bcrypt.compare(candidate, hash)
    alt Password Invalid
        Server-->>Client: 401 Unauthorized { message: "Invalid email or password" }
        Client-->>User: Display error alert
    else Password Valid
        Server->>Server: jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' })
        Server-->>Client: 200 OK { _id, name, email, role, token }
        Client->>Client: Save token & user to localStorage
        alt Role == 'patient'
            Client-->>User: Navigate to /patient-dashboard
        else Role == 'doctor' or 'admin'
            Client-->>User: Navigate to /dashboard
        end
    end
```

---

## 3. Database Entity Relationships (ER Diagram)

The MongoDB schema uses document referencing via `mongoose.Schema.Types.ObjectId`:

```mermaid
erDiagram
    USER ||--o| PATIENT : "links account via user field"
    USER ||--o| DOCTOR : "links staff account"
    DOCTOR ||--o{ PATIENT : "assigned to"
    DOCTOR ||--o{ APPOINTMENT : "consults on"
    PATIENT ||--o{ APPOINTMENT : "schedules"
    PATIENT ||--o{ MEDICAL_RECORD : "receives"
    DOCTOR ||--o{ MEDICAL_RECORD : "prescribes & diagnoses"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash, select false"
        string role "admin | doctor | patient"
        date createdAt
    }

    PATIENT {
        ObjectId _id PK
        string name
        int age
        string gender "Male | Female | Other"
        string contact
        string address
        string bloodGroup
        array medicalHistory
        ObjectId assignedDoctor FK
        boolean isAdmitted
        ObjectId user FK "sparse index ref to USER"
        date createdAt
    }

    DOCTOR {
        ObjectId _id PK
        string name
        string specialization
        string contact
        string email UK
        int experience
        boolean isAvailable
        ObjectId user FK
        date createdAt
    }

    APPOINTMENT {
        ObjectId _id PK
        ObjectId patient FK
        ObjectId doctor FK
        date date
        string reason
        string status "pending | confirmed | completed | cancelled"
        string notes
        date createdAt
    }

    MEDICAL_RECORD {
        ObjectId _id PK
        ObjectId patient FK
        ObjectId doctor FK
        string diagnosis
        string prescription
        string notes
        string reportFile "stored filename"
        string reportFileName "original filename"
        date createdAt
    }
```

---

## 4. Role-Specific Access Workflows

### 4.1 Patient Data Isolation Flow
Patients accessing clinical resources are strictly limited to their own records:

```mermaid
sequenceDiagram
    autonumber
    actor PatientUser as Authenticated Patient
    participant API as Express Router & Controllers
    participant PatientModel as Patient Model
    participant DB as MongoDB Atlas

    PatientUser->>API: GET /api/patients (Bearer JWT)
    API->>API: authMiddleware verifies JWT -> req.user.role == 'patient'
    API->>PatientModel: Patient.findOne({ user: req.user._id })
    DB-->>PatientModel: Linked patient record (or null)
    PatientModel-->>API: [myRecord]
    API-->>PatientUser: 200 OK { patients: [myRecord], total: 1 }

    Note over PatientUser,API: Attempted URL tampering / cross-patient lookup:
    PatientUser->>API: GET /api/patients/6724a2c0c9e77b1e4c9f9999
    API->>PatientModel: Patient.findById(req.params.id)
    DB-->>PatientModel: Document owned by another patient
    API->>API: Check: patient.user != req.user._id
    API-->>PatientUser: 403 Forbidden { message: "Access denied" }
```

---

## 5. Medical Record Creation & File Upload Flow

Diagnostic reports are processed via Multer disk storage:

```mermaid
sequenceDiagram
    autonumber
    actor DoctorUser as Doctor / Administrator
    participant Client as React Records Page
    participant Multer as Multer Storage Middleware
    participant Controller as recordController.js
    participant DB as MongoDB Atlas
    participant Disk as Local File System (/uploads)

    DoctorUser->>Client: Selects patient, enters diagnosis & attaches PDF
    Client->>Client: Constructs FormData with reportFile binary
    Client->>Multer: POST /api/records (multipart/form-data)
    Multer->>Multer: Validates MIME type (PDF/JPEG/PNG) & size (<5MB)
    Multer->>Disk: Writes unique file: Date.now() + '-' + originalname
    Multer->>Controller: Invokes createRecord with req.file metadata
    Controller->>DB: MedicalRecord.create({ ...body, reportFile, reportFileName })
    DB-->>Controller: Persisted MedicalRecord document
    Controller-->>Client: 201 Created with populated patient & doctor
    Client-->>DoctorUser: Table updates & upload progress displays 100%
```

