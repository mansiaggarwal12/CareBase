# 08. Frontend Architecture and User Interface Workflow

This document details the frontend implementation of **CareBase**, including routing structure, state management, UI components, API integration patterns, and complete user journeys.

---

## 1. Application Entry Point and Component Tree

```
index.html (mounts #root)
    └── src/main.jsx
          └── <BrowserRouter>
                └── <App> (wrapped by <AuthProvider>)
                      └── <Routes>
                            ├── Route: /login (<Login />)
                            ├── Route: /register (<Register />)
                            └── Protected Routes: (<ProtectedRoute> -> <AppLayout>)
                                  ├── <Sidebar />
                                  └── <main-content>
                                        ├── <Topbar />
                                        └── [Active Page Component]
                                              ├── <Dashboard />
                                              ├── <PatientDashboard />
                                              ├── <Patients />
                                              ├── <PatientForm />
                                              ├── <PatientDetail />
                                              ├── <Doctors />
                                              ├── <Appointments />
                                              └── <Records />
```

---

## 2. Routing and Layout Architecture

Client-side routing is configured using `react-router-dom` v7 in `frontend/src/App.jsx`.

### 2.1 Public Routes
- `/login`: Renders `Login.jsx`. If user is already authenticated, redirects automatically to `/patient-dashboard` (if role is patient) or `/dashboard` (otherwise).
- `/register`: Renders `Register.jsx`. Redirects authenticated users to their respective dashboard.

### 2.2 Protected Routes
All protected pages are wrapped with `<ProtectedRoute>` and nested inside `<AppLayout>`:
- `/dashboard`: Main administrative and clinical dashboard.
- `/patient-dashboard`: Dedicated portal for patient users.
- `/patients`: Paginated patient list with text search and admission filter.
- `/patients/new`: Form to create a new patient profile.
- `/patients/:id`: Individual patient dossier.
- `/patients/:id/edit`: Form to edit existing patient profile.
- `/doctors`: Doctor roster and creation form (restricted via `adminOnly` prop on `ProtectedRoute`).
- `/appointments`: Appointment schedule management.
- `/records`: Medical diagnostic encounters and report file uploads.
- `*` (Catch-all): Redirects to `/patient-dashboard` or `/dashboard`.

---

## 3. UI Component Catalog

### 3.1 Layout Components
- **`AppLayout` (`src/App.jsx`)**: Renders `<Sidebar />` as a fixed-width left navigation panel and wraps main content in `<div className="main-content">`.
- **`Sidebar` (`src/components/Sidebar.jsx`)**:
  - Displays brand identity: "🏥 CareBase".
  - Inspects `user.role` from `AuthContext` to conditionally render navigation links:
    - *Patient Role*: Displays *My Dashboard*, *My Appointments*, *My Records*, and *Logout*.
    - *Doctor Role*: Displays *Dashboard*, *All Patients*, *Add Patient*, *Appointments*, *Medical Records*, and *Logout*.
    - *Admin Role*: Additionally displays *Doctors*.
- **`Topbar` (`src/components/Topbar.jsx`)**:
  - Displays dynamic page title (e.g. "Patients", "Dashboard").
  - Displays user role badge (e.g., `<span className="badge bg-primary">DOCTOR</span>`) and user's full name.

### 3.2 Common and Feedback Components
- **`ProtectedRoute` (`src/components/ProtectedRoute.jsx`)**: Enforces authentication; evaluates `adminOnly` prop; redirects unauthenticated visitors to `/login`.
- **`Pagination` (`src/components/Pagination.jsx`)**: Reusable pagination control rendering *Previous*, individual numbered pages, and *Next* buttons.
- **`ErrorAlert` (`src/components/ErrorAlert.jsx`)**: Dismissible Bootstrap alert component for displaying validation errors or API failure messages.
- **`Spinner` (`src/components/Spinner.jsx`)**: Centered Bootstrap loading spinner with customizable status label.

---

## 4. API Client and State Management

### 4.1 Axios Service Configuration (`src/services/api.js`)
- Initializes an Axios instance with base URL set to `import.meta.env.VITE_API_URL || '/api'`.
- Configured with two global interceptors:
  1. **Request Interceptor**: Reads `carebase_token` from `localStorage` and appends `Authorization: Bearer <token>`.
  2. **Response Interceptor**: Intercepts HTTP 401 Unauthorized responses, clears `localStorage`, and triggers `window.location.href = '/login'`.

### 4.2 Authentication State (`src/context/AuthContext.jsx`)
- Uses React Context and `useReducer` to maintain `user`, `token`, `loading`, and `error`.
- Automatically restores session from `localStorage` on initial page load.
- Provides actions: `login`, `register`, `logout`, and `clearError`.

---

## 5. End-to-End User Journeys

### 5.1 Journey 1: Doctor Patient Admission and Encounter
1. **Login**: Doctor navigates to `/login`, enters email and password, and clicks *Sign In*.
2. **Dashboard**: Routed to `/dashboard`. Reviews inpatient count and appointment statistics.
3. **Register Patient**: Clicks *Add Patient* in sidebar (`/patients/new`). Enters demographic data, assigns attending doctor, checks *Currently Admitted*, and clicks *Add Patient*.
4. **Schedule Appointment**: Navigates to `/appointments`, clicks *Schedule Appointment*, selects the patient, assigns a doctor, picks a consultation date, and submits.
5. **Record Diagnosis**: Navigates to `/records`, clicks *Add Record*, selects the patient, enters diagnosis and prescription, attaches a lab report PDF (max 5 MB), and watches the upload progress bar complete.

### 5.2 Journey 2: Admin Doctor and System Management
1. **Login**: Admin logs in at `/login`.
2. **Doctor Directory**: Navigates to `/doctors` in sidebar. Reviews existing physicians.
3. **Add Doctor**: Clicks *Add Doctor*, enters name, specialization, contact, email, and experience years. Clicks *Save Doctor*.
4. **Patient Maintenance**: Navigates to `/patients`, searches for a patient by name, clicks *Delete*, confirms the browser prompt, and verifies patient removal.

### 5.3 Journey 3: Patient Portal Self-Service
1. **Login**: Patient enters credentials at `/login`.
2. **Patient Dashboard**: Routed automatically to `/patient-dashboard`. Reviews personal demographic details, blood group, and admission status.
3. **Inspect Appointments**: Reviews personal upcoming appointments in the appointments table.
4. **Review Records & Reports**: Reviews diagnostic history and clicks the download button (`🏥 report.pdf`) to retrieve the physical lab report directly from the server.

