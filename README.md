# CareBase - Healthcare Management Platform

<div align="center">

![CareBase Logo](https://img.shields.io/badge/CareBase-Healthcare%20Management-blue?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-18.x-blue?style=for-the-badge&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-7.x-green?style=for-the-badge&logo=mongodb)
![Redis](https://img.shields.io/badge/Redis-7.x-red?style=for-the-badge&logo=redis)

**A full-stack MERN healthcare management system with role-based access control for Admins, Doctors, and Patients.**

</div>

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Problem Statement](#2-problem-statement)
3. [Features & Functionalities](#3-features--functionalities)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Folder Structure](#6-folder-structure)
7. [Database Schema](#7-database-schema)
8. [API Endpoint Documentation](#8-api-endpoint-documentation)
9. [Authentication Flow](#9-authentication-flow)
10. [Role-Based Access Control](#10-role-based-access-control)
11. [Installation & Setup](#11-installation--setup)
12. [Environment Variable Configuration](#12-environment-variable-configuration)
13. [Running the Application](#13-running-the-application)
14. [Postman Testing Instructions](#14-postman-testing-instructions)
15. [Deployment Instructions](#15-deployment-instructions)

---

## 1. Project Introduction

**CareBase** is a comprehensive healthcare management platform designed to streamline the interaction between healthcare providers and patients. Built on the MERN (MongoDB, Express.js, React, Node.js) stack, CareBase provides a secure, scalable, and intuitive system for managing healthcare operations end-to-end.

The platform supports three distinct user roles:
- **Administrators** – oversee all platform operations, manage users, and view analytics
- **Doctors** – manage appointments, write prescriptions, and track patient histories
- **Patients** – book appointments, access prescriptions, and upload medical documents

CareBase implements industry-standard security practices including JWT-based authentication, bcrypt password hashing, role-based authorization middleware, and input validation. Performance is enhanced through Redis caching for frequently accessed data, and all application events are tracked using Winston structured logging.

This project was developed as a backend engineering capstone, demonstrating mastery of Node.js, Express.js, MongoDB, RESTful API design, security patterns, and full-stack integration.

---

## 2. Problem Statement

The traditional healthcare system faces several critical operational challenges:

| Problem | Impact |
|---------|--------|
| **Paper-based appointment booking** | Scheduling conflicts, missed appointments, no reminders |
| **Siloed patient records** | Doctors lack access to complete patient history |
| **Manual prescription management** | Risk of errors, illegible handwriting, lost prescriptions |
| **No centralized document storage** | Medical reports scattered across physical files |
| **Lack of admin visibility** | No real-time dashboard for operational insights |
| **Inefficient communication** | No structured channel between patients and providers |

CareBase solves these problems by:
- Providing a **centralized digital platform** accessible to all stakeholders
- Enabling **real-time appointment management** with conflict prevention (unique slot indexing)
- Offering **digital prescription creation and tracking** linked to appointments
- Supporting **secure medical document uploads** with categorization
- Delivering **admin dashboards** with aggregated analytics
- Enforcing **role-based access** so each user sees only relevant information

---

## 3. Features & Functionalities

### 👨‍💼 Admin Features
- **User Management**: Create, view, update, and soft-delete users (patients, doctors, admins)
- **Doctor Management**: Add/remove doctors with full profile details (specialization, qualification, fees)
- **Platform Analytics**: Dashboard with total counts (users, doctors, patients, appointments)
- **Appointment Overview**: View all appointments across the platform with filtering
- **Role Assignment**: Assign roles during registration
- **Audit Visibility**: Monitor all platform activities through structured logs

### 👨‍⚕️ Doctor Features
- **Appointment Management**: View assigned appointments, approve/reject/complete them
- **Prescription Writing**: Create digital prescriptions linked to appointments and patients
- **Patient Profile View**: Access patient demographics and medical history
- **Availability Configuration**: Set weekly availability slots (day, start time, end time)
- **Profile Management**: Update personal and professional information

### 🏥 Patient Features
- **Doctor Discovery**: Browse all doctors with search (by name/specialization) and pagination
- **Appointment Booking**: Book appointments with preferred doctors on available slots
- **Appointment Tracking**: View status of all personal appointments (pending/approved/completed)
- **Prescription Access**: View prescriptions written by doctors
- **Medical Document Upload**: Upload reports, scans, and medical files (PDF, images)
- **Document Management**: View and manage personal medical document library
- **Profile Management**: Update personal details and medical history

### 🔐 Cross-Cutting Features
- JWT-based stateless authentication
- bcrypt password hashing (10 rounds)
- Express-validator input validation
- Redis caching for public doctor listings (5-minute TTL)
- Winston structured logging (console + file)
- Multer file upload handling
- CORS configuration for frontend integration
- Comprehensive error handling with custom ApiError class

---

## 4. Technology Stack

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 20.x | JavaScript runtime environment |
| **Express.js** | 4.x | Web application framework |
| **MongoDB** | 7.x | NoSQL document database |
| **Mongoose** | 8.x | MongoDB ODM for schema modeling |
| **Redis** | 7.x | In-memory data caching |
| **ioredis** | 5.x | Redis client for Node.js |
| **bcryptjs** | 2.x | Password hashing |
| **jsonwebtoken** | 9.x | JWT generation and verification |
| **express-validator** | 7.x | Request input validation |
| **multer** | 1.x | Multipart/form-data file uploads |
| **winston** | 3.x | Structured application logging |
| **dotenv** | 16.x | Environment variable management |
| **cors** | 2.x | Cross-Origin Resource Sharing |

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18.x | UI component library |
| **Vite** | 5.x | Build tool and dev server |
| **React Router DOM** | 6.x | Client-side routing |
| **Axios** | 1.x | HTTP client for API calls |
| **Tailwind CSS** | 3.x | Utility-first CSS framework |
| **React Query** | 5.x | Server state management and caching |
| **React Hook Form** | 7.x | Form state and validation |

### Infrastructure & DevOps

| Technology | Purpose |
|-----------|---------|
| **Docker** | Containerization of services |
| **Docker Compose** | Multi-container orchestration |
| **GitHub Actions** | CI/CD pipeline automation |
| **MongoDB Atlas** | Cloud-hosted MongoDB (production) |
| **Render** | Backend hosting (production) |
| **Vercel** | Frontend hosting (production) |
| **Redis Cloud** | Cloud Redis instance (production) |

---

## 5. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                  │
│                                                                         │
│   ┌───────────────────────────────────────────────────────────────┐    │
│   │          React Frontend (Vite + TailwindCSS)                   │    │
│   │   localhost:5173  /  https://carebase.vercel.app              │    │
│   │                                                                │    │
│   │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │    │
│   │   │  Admin   │  │  Doctor  │  │  Patient │  │    Auth    │  │    │
│   │   │  Pages   │  │  Pages   │  │  Pages   │  │   Pages    │  │    │
│   │   └──────────┘  └──────────┘  └──────────┘  └────────────┘  │    │
│   └───────────────────────────────────────────────────────────────┘    │
│                           │  HTTP/HTTPS (Axios)                         │
└───────────────────────────┼─────────────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────────────┐
│                           API GATEWAY LAYER                             │
│                                                                         │
│   ┌───────────────────────────────────────────────────────────────┐    │
│   │          Express.js Backend (Node.js 20)                       │    │
│   │   localhost:5000  /  https://carebase-api.onrender.com        │    │
│   │                                                                │    │
│   │   ┌──────────────────────────────────────────────────────┐   │    │
│   │   │                  Middleware Stack                     │   │    │
│   │   │   CORS → JSON Parser → Auth → Role → Validation      │   │    │
│   │   └──────────────────────────────────────────────────────┘   │    │
│   │                                                                │    │
│   │   ┌────────┐ ┌────────┐ ┌──────────┐ ┌────────┐ ┌────────┐  │    │
│   │   │  Auth  │ │ Users  │ │ Doctors  │ │Appmts  │ │ More.. │  │    │
│   │   │ Routes │ │ Routes │ │  Routes  │ │ Routes │ │        │  │    │
│   │   └────────┘ └────────┘ └──────────┘ └────────┘ └────────┘  │    │
│   │                                                                │    │
│   │   ┌──────────────────────────────────────────────────────┐   │    │
│   │   │                   Controllers                         │   │    │
│   │   │  authCtrl | userCtrl | doctorCtrl | appointmentCtrl  │   │    │
│   │   └──────────────────────────────────────────────────────┘   │    │
│   └───────────────────────────────────────────────────────────────┘    │
│                   │                        │                            │
└───────────────────┼────────────────────────┼────────────────────────────┘
                    │                        │
     ┌──────────────▼──────────┐  ┌─────────▼────────────────┐
     │      DATA LAYER          │  │      CACHE LAYER          │
     │                         │  │                           │
     │  ┌─────────────────┐    │  │  ┌───────────────────┐   │
     │  │   MongoDB Atlas  │    │  │  │  Redis (Cache)    │   │
     │  │                 │    │  │  │                   │   │
     │  │  Collections:   │    │  │  │  Keys:            │   │
     │  │  - users        │    │  │  │  - all_doctors    │   │
     │  │  - doctors      │    │  │  │  - doctor_{id}    │   │
     │  │  - patients     │    │  │  │  - dashboard_stats│   │
     │  │  - appointments │    │  │  │                   │   │
     │  │  - prescriptions│    │  │  │  TTL: 5 minutes   │   │
     │  │  - medicaldocs  │    │  │  └───────────────────┘   │
     │  └─────────────────┘    │  └───────────────────────────┘
     └─────────────────────────┘

Legend:
  → Data flow direction
  Auth: JWT Bearer Token in Authorization header
  All writes invalidate relevant Redis cache keys
```

---

## 6. Folder Structure

### Backend
```
backend/
├── config/
│   ├── db.js                    # MongoDB connection with Mongoose
│   └── redis.js                 # Redis client using ioredis (graceful fallback)
├── controllers/
│   ├── authController.js        # register, login, getMe, logout
│   ├── userController.js        # CRUD for users (admin)
│   ├── doctorController.js      # Doctor management + Redis cache
│   ├── patientController.js     # Patient profile management
│   ├── appointmentController.js # Appointment booking and status management
│   ├── prescriptionController.js# Prescription creation and retrieval
│   ├── documentController.js    # Medical document upload/management
│   └── dashboardController.js   # Aggregated platform analytics
├── middleware/
│   ├── authMiddleware.js        # JWT verification → req.user
│   ├── roleMiddleware.js        # Role-based route guard
│   ├── errorMiddleware.js       # Global error handler
│   ├── uploadMiddleware.js      # Multer config for file uploads
│   └── validationMiddleware.js  # express-validator result checker
├── models/
│   ├── User.js                  # Base user schema (all roles)
│   ├── Doctor.js                # Doctor profile linked to User
│   ├── Patient.js               # Patient profile linked to User
│   ├── Appointment.js           # Appointment records
│   ├── Prescription.js          # Prescription records
│   └── MedicalDocument.js       # Medical file metadata
├── routes/
│   ├── authRoutes.js            # /api/auth/*
│   ├── userRoutes.js            # /api/users/*
│   ├── doctorRoutes.js          # /api/doctors/*
│   ├── patientRoutes.js         # /api/patients/*
│   ├── appointmentRoutes.js     # /api/appointments/*
│   ├── prescriptionRoutes.js    # /api/prescriptions/*
│   ├── documentRoutes.js        # /api/documents/*
│   └── dashboardRoutes.js       # /api/dashboard/*
├── utils/
│   ├── logger.js                # Winston logger (console + file)
│   ├── generateToken.js         # JWT signing utility
│   ├── ApiError.js              # Custom error class
│   └── asyncHandler.js          # Async route wrapper (no try/catch)
├── validators/
│   ├── authValidator.js         # Registration and login validation rules
│   ├── appointmentValidator.js  # Appointment booking validation rules
│   └── userValidator.js         # User update validation rules
├── seeds/
│   └── seed.js                  # Database seeder (admin + sample data)
├── uploads/
│   └── .gitkeep                 # Keeps uploads dir in git
├── app.js                       # Express app setup (middleware, routes)
├── server.js                    # HTTP server entry point
├── package.json                 # Dependencies and scripts
├── .env.example                 # Environment variable template
├── .gitignore                   # Git ignore rules
└── Dockerfile                   # Docker container definition
```

### Frontend
```
frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/
│   │   └── axios.js             # Axios instance with interceptors
│   ├── assets/
│   │   └── images/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── UsersList.jsx
│   │   │   └── DoctorsList.jsx
│   │   ├── doctor/
│   │   │   ├── DoctorDashboard.jsx
│   │   │   ├── AppointmentsList.jsx
│   │   │   └── PrescriptionForm.jsx
│   │   └── patient/
│   │       ├── PatientDashboard.jsx
│   │       ├── DoctorSearch.jsx
│   │       ├── BookAppointment.jsx
│   │       └── DocumentUpload.jsx
│   ├── context/
│   │   └── AuthContext.jsx      # Global auth state
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useDoctors.js
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── DashboardPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── utils/
│   │   └── helpers.js
│   ├── App.jsx                  # Route definitions
│   └── main.jsx                 # React entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── .env.example
└── Dockerfile
```

### Project Root
```
BR PROJECT 3.0/
├── backend/                     # Express.js backend
├── frontend/                    # React frontend
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD
├── README.md                    # This file
├── EVALUATION_GUIDE.md          # Syllabus-to-code mapping
├── CareBase.postman_collection.json  # API testing collection
├── docker-compose.yml           # Multi-service orchestration
└── .gitignore                   # Root git ignore rules
```

---

## 7. Database Schema

### Collection: `users`

The base collection for all platform users. Role determines what profile document is linked.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `name` | String | required, trim | Full name of the user |
| `email` | String | required, unique, lowercase | Login email address |
| `password` | String | required, minLength:6, select:false | bcrypt hashed password |
| `role` | String | enum: admin/doctor/patient, default:patient | Platform role |
| `phone` | String | optional | Contact phone number |
| `profileImage` | String | optional | URL/path to profile image |
| `isActive` | Boolean | default:true | Soft delete flag |
| `createdAt` | Date | auto | Timestamp (Mongoose timestamps) |
| `updatedAt` | Date | auto | Last modification timestamp |

**Virtual**: `fullName` → returns `this.name`
**Pre-save hook**: Hashes `password` with bcrypt (10 rounds) if modified
**Instance method**: `comparePassword(candidatePwd)` → returns Boolean
**Index**: Unique on `email`

---

### Collection: `doctors`

Professional profile for users with role='doctor'. Linked 1:1 to a user document.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `userId` | ObjectId | ref:User, required, unique | Link to user document |
| `specialization` | String | required | Medical specialization (e.g., Cardiology) |
| `qualification` | String | required | Highest qualification (e.g., MBBS, MD) |
| `experience` | Number | default:0 | Years of experience |
| `consultationFee` | Number | default:0 | Fee per consultation (₹) |
| `availability` | Array | optional | Weekly availability slots |
| `availability[].day` | String | — | Day of week (e.g., Monday) |
| `availability[].startTime` | String | — | Slot start (e.g., 09:00) |
| `availability[].endTime` | String | — | Slot end (e.g., 17:00) |
| `biography` | String | optional | Doctor bio/about |
| `createdAt` | Date | auto | Timestamps |
| `updatedAt` | Date | auto | Timestamps |

**Compound Index**: `{ userId: 1, specialization: 1 }`

---

### Collection: `patients`

Personal and medical profile for users with role='patient'. Linked 1:1 to a user document.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `userId` | ObjectId | ref:User, required, unique | Link to user document |
| `dateOfBirth` | Date | optional | Patient date of birth |
| `gender` | String | enum: male/female/other | Biological gender |
| `bloodGroup` | String | optional | Blood type (e.g., O+) |
| `address` | String | optional | Residential address |
| `medicalHistory` | [String] | optional | Array of past diagnoses/conditions |
| `createdAt` | Date | auto | Timestamps |
| `updatedAt` | Date | auto | Timestamps |

---

### Collection: `appointments`

Records of appointment bookings between patients and doctors.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `patientId` | ObjectId | ref:Patient, required | Booking patient |
| `doctorId` | ObjectId | ref:Doctor, required | Assigned doctor |
| `appointmentDate` | Date | required | Date of appointment |
| `appointmentTime` | String | required | Time slot (e.g., 10:00) |
| `reason` | String | required | Reason for visit |
| `status` | String | enum, default:pending | pending/approved/rejected/completed/cancelled |
| `createdAt` | Date | auto | Timestamps |
| `updatedAt` | Date | auto | Timestamps |

**Compound Index**: `{ doctorId:1, appointmentDate:1, appointmentTime:1 }` unique:true — prevents double booking
**Index**: `{ patientId:1, status:1 }` — fast patient appointment queries

---

### Collection: `prescriptions`

Digital prescriptions written by doctors, optionally linked to appointments.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `patientId` | ObjectId | ref:Patient, required | Target patient |
| `doctorId` | ObjectId | ref:Doctor, required | Prescribing doctor |
| `appointmentId` | ObjectId | ref:Appointment, optional | Linked appointment |
| `diagnosis` | String | required | Primary diagnosis |
| `medicines` | Array | — | List of prescribed medicines |
| `medicines[].name` | String | — | Medicine name |
| `medicines[].dosage` | String | — | Dosage (e.g., 500mg) |
| `medicines[].frequency` | String | — | Frequency (e.g., twice daily) |
| `medicines[].duration` | String | — | Duration (e.g., 7 days) |
| `instructions` | String | optional | General instructions |
| `notes` | String | optional | Doctor's notes |
| `createdAt` | Date | auto | Timestamps |
| `updatedAt` | Date | auto | Timestamps |

---

### Collection: `medicaldocuments`

Metadata for medical files uploaded by patients or doctors.

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| `_id` | ObjectId | auto | MongoDB document ID |
| `patientId` | ObjectId | ref:Patient, required | Owning patient |
| `uploadedBy` | ObjectId | ref:User, required | Uploader (patient or doctor) |
| `fileName` | String | required | Original filename |
| `fileUrl` | String | required | Server path or URL to file |
| `documentType` | String | enum, default:other | report/prescription/scan/other |
| `createdAt` | Date | auto | Timestamps |
| `updatedAt` | Date | auto | Timestamps |

---

## 8. API Endpoint Documentation

**Base URL**: `http://localhost:5000/api`
**Auth**: Include `Authorization: Bearer <token>` header for protected routes

### Auth Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `POST` | `/auth/register` | ❌ | Public | Register new user (creates User + profile) |
| `POST` | `/auth/login` | ❌ | Public | Login with email/password, returns JWT |
| `GET` | `/auth/me` | ✅ | Any | Get current authenticated user profile |
| `POST` | `/auth/logout` | ✅ | Any | Logout (stateless, clears client token) |

### User Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `GET` | `/users` | ✅ | Admin | List all users (paginated, filterable by role) |
| `GET` | `/users/:id` | ✅ | Admin | Get user by ID |
| `PUT` | `/users/:id` | ✅ | Admin | Update any user's details |
| `DELETE` | `/users/:id` | ✅ | Admin | Soft-delete user (sets isActive=false) |
| `PUT` | `/users/me` | ✅ | Any | Update own profile details |

### Doctor Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `GET` | `/doctors` | ❌ | Public | List all active doctors (paginated, searchable, Redis cached) |
| `GET` | `/doctors?search=cardio&page=1&limit=10` | ❌ | Public | Search doctors by name or specialization |
| `GET` | `/doctors/:id` | ❌ | Public | Get single doctor's full profile |
| `POST` | `/doctors` | ✅ | Admin | Create new doctor (creates user + doctor profile) |
| `PUT` | `/doctors/:id` | ✅ | Admin | Update doctor's professional profile |
| `DELETE` | `/doctors/:id` | ✅ | Admin | Remove doctor from platform |

### Patient Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `GET` | `/patients` | ✅ | Admin, Doctor | List all patients (paginated) |
| `GET` | `/patients/:id` | ✅ | Admin, Doctor, Patient (own) | Get patient profile |
| `PUT` | `/patients/:id` | ✅ | Admin, Patient (own) | Update patient profile |
| `GET` | `/patients/me` | ✅ | Patient | Get own patient profile |

### Appointment Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `POST` | `/appointments` | ✅ | Patient | Book a new appointment |
| `GET` | `/appointments` | ✅ | Any | Get appointments (filtered by role automatically) |
| `GET` | `/appointments/:id` | ✅ | Any | Get single appointment details |
| `PATCH` | `/appointments/:id/status` | ✅ | Doctor, Admin | Update appointment status |
| `DELETE` | `/appointments/:id` | ✅ | Patient (own), Admin | Cancel/delete appointment |

### Prescription Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `POST` | `/prescriptions` | ✅ | Doctor | Create prescription for a patient |
| `GET` | `/prescriptions` | ✅ | Any | Get prescriptions (filtered by role) |
| `GET` | `/prescriptions/:id` | ✅ | Any | Get single prescription |
| `PUT` | `/prescriptions/:id` | ✅ | Doctor (own) | Update prescription |
| `DELETE` | `/prescriptions/:id` | ✅ | Admin | Delete prescription |

### Document Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `POST` | `/documents/upload` | ✅ | Patient, Doctor | Upload medical document (multipart/form-data) |
| `GET` | `/documents` | ✅ | Any | Get documents (filtered by role) |
| `GET` | `/documents/:id` | ✅ | Any | Get single document metadata |
| `DELETE` | `/documents/:id` | ✅ | Patient (own), Admin | Delete document |

### Dashboard Endpoints

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|:---:|------|-------------|
| `GET` | `/dashboard/stats` | ✅ | Admin | Platform-wide statistics (aggregation) |
| `GET` | `/dashboard/recent` | ✅ | Admin | Recent appointments and registrations |

---

## 9. Authentication Flow

CareBase uses **stateless JWT (JSON Web Token)** authentication. No session storage is used server-side.

```
┌─────────┐                              ┌──────────┐                 ┌──────────┐
│ Client  │                              │  Server  │                 │  MongoDB │
└────┬────┘                              └────┬─────┘                 └────┬─────┘
     │                                        │                            │
     │  POST /auth/login                       │                            │
     │  { email, password }                    │                            │
     │───────────────────────────────────────>│                            │
     │                                        │  db.findOne({ email })     │
     │                                        │──────────────────────────>│
     │                                        │  returns User document     │
     │                                        │<──────────────────────────│
     │                                        │                            │
     │                                        │  bcrypt.compare(password,  │
     │                                        │    user.password)          │
     │                                        │  → true/false              │
     │                                        │                            │
     │                                        │  jwt.sign({               │
     │                                        │    id: user._id,           │
     │                                        │    role: user.role         │
     │                                        │  }, JWT_SECRET, {expires}) │
     │                                        │                            │
     │  200 OK { token, user }                │                            │
     │<───────────────────────────────────────│                            │
     │                                        │                            │
     │  Client stores token in localStorage   │                            │
     │                                        │                            │
     │  GET /api/protected-route              │                            │
     │  Authorization: Bearer <token>          │                            │
     │───────────────────────────────────────>│                            │
     │                                        │  authMiddleware:           │
     │                                        │  jwt.verify(token,secret)  │
     │                                        │  → decoded { id, role }    │
     │                                        │                            │
     │                                        │  db.findById(decoded.id)   │
     │                                        │──────────────────────────>│
     │                                        │  returns User              │
     │                                        │<──────────────────────────│
     │                                        │                            │
     │                                        │  req.user = user           │
     │                                        │  next() → controller       │
     │                                        │                            │
     │  200 OK { data }                       │                            │
     │<───────────────────────────────────────│                            │
```

### Token Details
- **Algorithm**: HS256 (HMAC-SHA256)
- **Payload**: `{ id: userId, role: userRole, iat, exp }`
- **Expiration**: Configurable via `JWT_EXPIRES_IN` (default: `7d`)
- **Storage**: Client-side (localStorage or memory)
- **Logout**: Client deletes token; server is stateless

---

## 10. Role-Based Access Control

CareBase implements a two-layer authorization system:
1. **`authMiddleware`**: Verifies JWT, sets `req.user`
2. **`roleMiddleware`**: Checks `req.user.role` against allowed roles

### Permission Matrix

| Feature | Admin | Doctor | Patient | Public |
|---------|:-----:|:------:|:-------:|:------:|
| Register / Login | ✅ | ✅ | ✅ | ✅ |
| View all users | ✅ | ❌ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ | ❌ |
| View all doctors | ✅ | ✅ | ✅ | ✅ |
| Create/Edit doctors | ✅ | ❌ | ❌ | ❌ |
| View all patients | ✅ | ✅ | ❌ | ❌ |
| View own patient profile | ✅ | ✅ | ✅ | ❌ |
| Book appointment | ❌ | ❌ | ✅ | ❌ |
| View own appointments | ✅ | ✅ | ✅ | ❌ |
| Approve/Reject appointments | ✅ | ✅ | ❌ | ❌ |
| Write prescriptions | ✅ | ✅ | ❌ | ❌ |
| View prescriptions | ✅ | ✅ | ✅ (own) | ❌ |
| Upload documents | ✅ | ✅ | ✅ | ❌ |
| View documents | ✅ | ✅ | ✅ (own) | ❌ |
| Dashboard analytics | ✅ | ❌ | ❌ | ❌ |

### Middleware Usage Example

```javascript
// Routes with role protection:
router.get('/users',          protect, authorize('admin'),           getAllUsers);
router.get('/doctors',        getAllDoctors);                          // public
router.post('/appointments',  protect, authorize('patient'),          createAppointment);
router.patch('/appointments/:id/status', protect, authorize('doctor','admin'), updateStatus);
router.get('/dashboard/stats', protect, authorize('admin'),           getStats);
```

---

## 11. Installation & Setup

### Prerequisites

Ensure you have the following installed:

| Requirement | Version | Check |
|------------|---------|-------|
| Node.js | ≥ 20.0.0 | `node --version` |
| npm | ≥ 10.0.0 | `npm --version` |
| MongoDB | Local or Atlas | `mongod --version` |
| Redis | Local or Cloud | `redis-server --version` |
| Git | Any | `git --version` |

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/carebase.git
cd carebase
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Backend Environment

```bash
cp .env.example .env
# Edit .env with your actual values (see section 12)
```

### Step 4: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 5: Configure Frontend Environment

```bash
cp .env.example .env
# Edit VITE_API_URL if needed
```

### Step 6: Seed the Database (Optional but Recommended)

```bash
cd ../backend
npm run seed
# Creates: admin@carebase.com / Admin@123, sample doctors, patients
```

### Step 7: Start Redis (if using locally)

```bash
# Windows (via WSL or Docker)
docker run -d -p 6379:6379 redis:7-alpine

# macOS/Linux
redis-server
```

---

## 12. Environment Variable Configuration

### Backend (`backend/.env`)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/carebase?retryWrites=true&w=majority

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_EXPIRES_IN=7d

# Redis Cache
REDIS_URL=redis://localhost:6379

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

| Variable | Required | Description |
|----------|:--------:|-------------|
| `PORT` | ✅ | Port for Express server (default: 5000) |
| `NODE_ENV` | ✅ | Environment: `development` or `production` |
| `MONGO_URI` | ✅ | MongoDB connection string (Atlas or local) |
| `JWT_SECRET` | ✅ | Secret key for JWT signing (min. 32 chars) |
| `JWT_EXPIRES_IN` | ✅ | Token expiry (e.g., `7d`, `24h`, `3600`) |
| `REDIS_URL` | ⚠️ | Redis connection URL (graceful skip if absent) |
| `CLIENT_URL` | ✅ | Frontend URL allowed by CORS policy |

### Frontend (`frontend/.env`)

```env
# API Base URL
VITE_API_URL=http://localhost:5000/api
```

| Variable | Required | Description |
|----------|:--------:|-------------|
| `VITE_API_URL` | ✅ | Backend API URL used by Axios |

> **Note**: All Vite environment variables must be prefixed with `VITE_` to be accessible in the browser.

---

## 13. Running the Application

### Development Mode

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
# Watching for file changes with nodemon
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Dev server starts at http://localhost:5173
# Hot Module Replacement (HMR) enabled
```

### Production Mode

**Backend:**
```bash
cd backend
npm start
# NODE_ENV=production node server.js
```

**Frontend (Build + Serve):**
```bash
cd frontend
npm run build
# Creates optimized build in /dist
npm run preview
# Preview production build locally
```

### Using Docker Compose (Full Stack)

```bash
# From project root
docker-compose up --build
# Backend: http://localhost:5000
# Frontend: http://localhost:80
# Redis: localhost:6379
```

### Available npm Scripts

**Backend `package.json` scripts:**

| Script | Command | Description |
|--------|---------|-------------|
| `npm start` | `node server.js` | Production start |
| `npm run dev` | `nodemon server.js` | Development with hot reload |
| `npm run seed` | `node seeds/seed.js` | Seed database with sample data |
| `npm test` | `jest` | Run test suite |

**Frontend `package.json` scripts:**

| Script | Command | Description |
|--------|---------|-------------|
| `npm run dev` | `vite` | Development server |
| `npm run build` | `vite build` | Production build |
| `npm run preview` | `vite preview` | Preview production build |
| `npm run lint` | `eslint src/` | Run ESLint |

---

## 14. Postman Testing Instructions

### Setup

1. **Import the collection**: Open Postman → Import → Select `CareBase.postman_collection.json`
2. **Create an Environment** named `CareBase Local`:
   - `baseUrl` = `http://localhost:5000/api`
   - `token` = *(leave blank, auto-set after login)*
3. **Select Environment** from the top-right dropdown

### Quick Start Test Flow

```
Step 1: Register a user (Auth → Register)
Step 2: Login (Auth → Login)
        → Token auto-saved to environment via test script
Step 3: Test authenticated endpoints using {{token}}
```

### Authentication

After running the **Login** request, the test script automatically sets:
```javascript
pm.environment.set('token', pm.response.json().data.token);
```
All subsequent requests use `Authorization: Bearer {{token}}` automatically.

### Testing Each Module

| Module | Recommended Test Order |
|--------|------------------------|
| **Auth** | Register → Login → Get Me → Logout |
| **Doctors** | Get All (public) → Get By ID → Create (admin) → Update → Delete |
| **Patients** | Get All → Get By ID → Update Profile |
| **Appointments** | Book (patient) → Get All → Approve (doctor) → Complete |
| **Prescriptions** | Create (doctor) → Get All → Get By ID |
| **Documents** | Upload (multipart) → Get All → Delete |
| **Dashboard** | Get Stats (admin only) |

### Common Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Resource created |
| `400` | Validation error or bad request |
| `401` | Unauthorized (no or invalid token) |
| `403` | Forbidden (insufficient role) |
| `404` | Resource not found |
| `409` | Conflict (duplicate slot, existing user) |
| `500` | Internal server error |

---

## 15. Deployment Instructions

### Backend — Render.com

1. **Create Account** at [render.com](https://render.com)
2. **New Web Service** → Connect your GitHub repository
3. **Configure Service**:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Node Version**: `20`
4. **Environment Variables** — Add all from `backend/.env`:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = strong secret key
   - `JWT_EXPIRES_IN` = `7d`
   - `REDIS_URL` = your Redis Cloud URL
   - `CLIENT_URL` = your Vercel frontend URL
   - `NODE_ENV` = `production`
5. **Deploy** — Render auto-deploys on every push to `main`

### Frontend — Vercel

1. **Create Account** at [vercel.com](https://vercel.com)
2. **New Project** → Import your GitHub repository
3. **Configure Project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - `VITE_API_URL` = `https://your-render-service.onrender.com/api`
5. **Deploy** — Vercel auto-deploys on every push

### Database — MongoDB Atlas

1. **Create Account** at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. **Create Free Cluster** (M0 Sandbox)
3. **Database Access** → Create user with read/write permissions
4. **Network Access** → Add IP `0.0.0.0/0` (allow from anywhere) or Render's IP
5. **Connect** → Copy connection string → Replace in `MONGO_URI`

### Redis — Redis Cloud

1. **Create Account** at [redis.io/try-free](https://redis.io/try-free)
2. **Create Free Database**
3. **Copy connection URL** → Set as `REDIS_URL` in Render environment

### Docker Deployment (Self-Hosted)

```bash
# 1. Set environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with production values

# 2. Build and start all services
docker-compose up -d --build

# 3. Verify services are running
docker-compose ps

# 4. View logs
docker-compose logs -f backend

# 5. Seed production database
docker-compose exec backend npm run seed
```

### Post-Deployment Checklist

- [ ] Backend health check: `GET https://your-api.onrender.com/api/auth/me` returns 401 (not 500)
- [ ] Frontend loads at Vercel URL
- [ ] Login with seeded admin credentials works
- [ ] Doctor listing loads (tests MongoDB + Redis)
- [ ] File upload works (tests Multer + disk storage)
- [ ] Check Render logs for errors

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'feat: add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request to `develop` branch

## License

This project is developed for educational purposes as part of the Backend Engineering II course.

---

<div align="center">
  <strong>CareBase</strong> — Built with ❤️ using Node.js, Express, MongoDB & React
  <br/>
  <sub>Healthcare Management Platform — Backend Engineering Capstone Project</sub>
</div>
