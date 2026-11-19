# 01. Complete Project Structure and File Inventory

This document provides a thorough audit of the entire directory tree of **CareBase**, detailing every configuration, source file, documentation asset, and deployment script.

---

## 1. Directory Tree Visualization

```
CareBase/
├── .github/
│   └── workflows/
│       └── ci.yml                         # GitHub Actions automated build & lint workflow
├── backend/
│   ├── config/
│   │   ├── db.js                          # MongoDB Mongoose connection handler
│   │   ├── logger.js                      # Winston multi-transport logger configuration
│   │   └── redis.js                       # ioredis client instance and caching helpers
│   ├── controllers/
│   │   ├── appointmentController.js       # Appointment CRUD and role-based filtering logic
│   │   ├── authController.js              # Authentication (register, login, getMe) logic
│   │   ├── dashboardController.js         # Hospital analytics aggregator and Redis integration
│   │   ├── doctorController.js            # Doctor directory CRUD logic
│   │   ├── patientController.js           # Patient management CRUD, search, and pagination logic
│   │   └── recordController.js            # Medical encounters and Multer file upload/download logic
│   ├── logs/
│   │   ├── combined.log                   # Winston combined execution log output
│   │   └── error.log                      # Winston error log output
│   ├── middleware/
│   │   ├── authMiddleware.js              # JWT verification (protect) and RBAC guard (authorize)
│   │   ├── errorMiddleware.js             # Centralized Express error handler (CastError, validation, JWT)
│   │   └── uploadMiddleware.js            # Multer diskStorage and file type/size filter
│   ├── models/
│   │   ├── Appointment.js                 # Mongoose schema for clinical appointments
│   │   ├── Doctor.js                      # Mongoose schema for doctor profiles
│   │   ├── MedicalRecord.js               # Mongoose schema for diagnostic records and attachments
│   │   ├── Patient.js                     # Mongoose schema for patient demographics and history
│   │   └── User.js                        # Mongoose schema for user credentials and roles
│   ├── routes/
│   │   ├── appointmentRoutes.js           # Express router for /api/appointments
│   │   ├── authRoutes.js                  # Express router for /api/auth
│   │   ├── dashboardRoutes.js             # Express router for /api/dashboard
│   │   ├── doctorRoutes.js                # Express router for /api/doctors
│   │   ├── patientRoutes.js               # Express router for /api/patients
│   │   └── recordRoutes.js                # Express router for /api/records
│   ├── uploads/                           # Destination folder for uploaded patient medical reports
│   ├── utils/
│   │   ├── nodeDemo.js                    # Demonstration script for Node.js core modules
│   │   └── patientUtils.js                # Utility functions for patient categorization
│   ├── .env                               # Active local environment variables
│   ├── .env.example                       # Template for environment variables
│   ├── Dockerfile                         # Container build recipe for backend
│   ├── package.json                       # Backend dependencies and execution scripts
│   ├── package-lock.json                  # Deterministic dependency lockfile
│   └── server.js                          # Main Express application initialization and server bootstrap
├── frontend/
│   ├── public/
│   │   ├── favicon.svg                    # Application favicon
│   │   └── icons.svg                      # SVG sprite sheet (inherited from Vite template)
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png                   # Vite template demo asset (unused in CareBase UI)
│   │   │   ├── typescript.svg             # Vite template demo icon (unused in CareBase UI)
│   │   │   └── vite.svg                   # Vite logo icon
│   │   ├── components/
│   │   │   ├── ErrorAlert.jsx             # Reusable Bootstrap alert for displaying error messages
│   │   │   ├── Pagination.jsx             # Reusable pagination controller component
│   │   │   ├── ProtectedRoute.jsx         # Client-side route authentication and RBAC guard
│   │   │   ├── Sidebar.jsx                # Collapsible left navigation bar with role-based links
│   │   │   ├── Spinner.jsx                # Centered Bootstrap loading spinner
│   │   │   └── Topbar.jsx                 # Top header displaying page title, user role, and name
│   │   ├── context/
│   │   │   └── AuthContext.jsx            # React Context & useReducer for global auth state
│   │   ├── hooks/
│   │   │   └── useFetch.js                # Custom hook for standard GET requests with loading/error state
│   │   ├── pages/
│   │   │   ├── Appointments.jsx           # Clinical appointments management page
│   │   │   ├── Dashboard.jsx              # Main hospital metrics and analytics dashboard
│   │   │   ├── Doctors.jsx                # Doctor roster and admin doctor creation/editing page
│   │   │   ├── Login.jsx                  # User login page
│   │   │   ├── PatientDashboard.jsx       # Dedicated patient self-service dashboard
│   │   │   ├── PatientDetail.jsx          # Individual patient summary and dossier page
│   │   │   ├── PatientForm.jsx            # Form for creating or editing patient profiles
│   │   │   ├── Patients.jsx               # Paginated patient directory with search and filter
│   │   │   ├── Records.jsx                # Medical diagnostic encounters and file upload page
│   │   │   └── Register.jsx               # User registration page
│   │   ├── services/
│   │   │   └── api.js                     # Centralized Axios instance with request/response interceptors
│   │   ├── App.jsx                        # Primary route definitions and application layout shell
│   │   ├── counter.ts                     # Vite starter counter demo (unused by active React UI)
│   │   ├── index.css                      # Global custom CSS styles (sidebar, cards, tables, badges)
│   │   ├── main.jsx                       # React DOM root entry point mounting <App />
│   │   ├── main.ts                        # Vite TypeScript starter entry (unused by index.html)
│   │   └── style.css                      # Vite starter CSS stylesheet (unused by active React UI)
│   ├── .env                               # Active frontend environment variables
│   ├── .gitignore                         # Frontend git ignore specification
│   ├── Dockerfile                         # Multi-stage container build recipe (Node build -> Nginx)
│   ├── index.html                         # SPA HTML entry point mounting /src/main.jsx
│   ├── package.json                       # Frontend dependencies and Vite scripts
│   ├── package-lock.json                  # Deterministic frontend dependency lockfile
│   ├── tsconfig.json                      # TypeScript compiler configuration (from starter template)
│   └── vite.config.js                     # Vite build tool and development proxy configuration
├── docs/                                  # Project documentation, academic reports, and viva guides
├── documentation/
│   └── project-audit/                     # [THIS DIRECTORY] Comprehensive technical audit deliverables
├── .gitignore                             # Root git ignore specification
├── docker-compose.yml                     # Multi-container orchestration (backend, frontend, redis)
└── README.md                              # Top-level project guide and architecture summary
```

---

## 2. Exhaustive File-by-File Breakdown

### 2.1 Root Level Configuration Files

#### `docker-compose.yml`
- **Purpose**: Defines and orchestrates the multi-container environment for CareBase.
- **Contents**: Defines three services:
  1. `backend`: Built from `./backend`, maps port `5000:5000`, injects environment variables (`MONGO_URI`, `JWT_SECRET`, `REDIS_HOST=redis`), mounts persistent volumes for `./backend/uploads` and `./backend/logs`, depends on `redis`.
  2. `frontend`: Built from `./frontend`, maps port `80:80`, depends on `backend`.
  3. `redis`: Uses official `redis:7-alpine` image, maps port `6379:6379`.
- **Dependencies**: Depends on Dockerfiles in `./backend/Dockerfile` and `./frontend/Dockerfile`.

#### `.gitignore`
- **Purpose**: Prevents version control tracking of volatile, sensitive, or generated assets.
- **Contents**: Excludes `node_modules`, `.env`, build outputs (`dist`), log files, and uploaded files.

#### `.github/workflows/ci.yml`
- **Purpose**: Continuous Integration pipeline executed on GitHub Actions upon push or pull request to `main` or `master`.
- **Contents**: Three parallel/dependent jobs:
  1. `backend`: Installs dependencies on Node 20 and runs syntax validation via `node --check server.js`.
  2. `frontend`: Installs dependencies on Node 20 and executes `npm run build` with `VITE_API_URL: http://localhost:5000/api`.
  3. `docker`: Needs `backend` and `frontend`; attempts `docker build` on backend and frontend Dockerfiles.
- **Note**: Does not run any unit tests or integration test suites because none are configured in `package.json`.

---

### 2.2 Backend Source Files (`backend/`)

#### `backend/server.js`
- **Purpose**: Primary application entry point, HTTP server initialization, middleware binding, and routing table setup.
- **Contents**:
  - Loads environment variables via `dotenv.config()`.
  - Initializes database connection via `connectDB()`.
  - Configures CORS middleware (origin set to `process.env.CLIENT_URL` or `http://localhost:3000`).
  - Sets up Morgan HTTP logger streaming into Winston (`config/logger.js`).
  - Body parsers (`express.json()`, `express.urlencoded({ extended: true })`).
  - Static file hosting for `/uploads` pointing to `backend/uploads`.
  - Mounts 6 core API routes (`/api/auth`, `/api/patients`, `/api/doctors`, `/api/appointments`, `/api/records`, `/api/dashboard`).
  - Implements healthcheck route `GET /api/health`.
  - 404 catch-all route handler.
  - Registers centralized `errorHandler` as terminal middleware.
  - Listens on `PORT` (defaults to 5000) and handles `unhandledRejection` by logging and exiting with status 1.
- **Used by**: Node runtime (`node server.js` or `npm run dev`).

#### `backend/config/db.js`
- **Purpose**: Establishes connection to MongoDB database via Mongoose.
- **Contents**: Exports asynchronous `connectDB` function. Invokes `mongoose.connect(process.env.MONGO_URI)`. Logs connected host upon success; logs error and calls `process.exit(1)` upon failure.
- **Used by**: `backend/server.js`.

#### `backend/config/logger.js`
- **Purpose**: Application-wide structured logging using Winston.
- **Contents**: Checks and automatically creates the `backend/logs` directory using `fs.existsSync` and `fs.mkdirSync`. Configures Winston logger with JSON formatting and ISO timestamp. Defines two file transports: `logs/error.log` (level: `error`) and `logs/combined.log` (level: `info`). Conditionally attaches a colorized console transport when `NODE_ENV !== 'production'`.
- **Used by**: `backend/server.js`, `backend/middleware/errorMiddleware.js`.

#### `backend/config/redis.js`
- **Purpose**: In-memory Redis client configuration and fail-safe caching utilities.
- **Contents**: Instantiates `ioredis` client if `process.env.REDIS_HOST` is defined. Configures `lazyConnect: true` and `retryStrategy: () => null` to prevent unhandled process crashes if Redis is offline. Exports three helper functions:
  1. `getCache(key)`: Retrieves and parses JSON cached string. Returns `null` on failure or disconnect.
  2. `setCache(key, data, ttlSeconds = 60)`: Serializes object and writes to Redis using `setex`.
  3. `deleteCache(key)`: Invalidates cache key.
- **Used by**: `backend/controllers/dashboardController.js`, `backend/controllers/patientController.js`.

#### `backend/middleware/authMiddleware.js`
- **Purpose**: Security boundary for JWT authentication and role-based authorization.
- **Contents**:
  - `protect`: Extracts Bearer token from HTTP `Authorization` header, verifies token using `jwt.verify(token, process.env.JWT_SECRET)`, fetches user from MongoDB (`User.findById(decoded.id).select('-password')`), attaches user object to `req.user`, or returns HTTP 401.
  - `authorize(...roles)`: Higher-order function returning an Express middleware that checks if `roles.includes(req.user.role)`. Rejects unauthorized requests with HTTP 403.
- **Used by**: All route modules in `backend/routes/`.

#### `backend/middleware/errorMiddleware.js`
- **Purpose**: Centralized Express 4-parameter error interception and formatting.
- **Contents**: Intercepts errors passed via `next(err)`. Identifies specific Mongoose/JWT errors:
  - `CastError`: Formats invalid ObjectIDs to HTTP 400 (`Invalid ID format`).
  - `11000 duplicate key`: Formats duplicate unique index conflicts to HTTP 400 (`<Field> already exists`).
  - `ValidationError`: Combines validation messages into comma-separated HTTP 400.
  - `JsonWebTokenError`: Formats invalid token to HTTP 401.
  Logs formatted error via Winston logger (`logger.error`). Appends stack trace only if `NODE_ENV === 'development'`.
- **Used by**: `backend/server.js`.

#### `backend/middleware/uploadMiddleware.js`
- **Purpose**: Handles multipart/form-data file uploads for medical diagnostic reports using Multer.
- **Contents**: Creates `backend/uploads` directory if missing. Configures `multer.diskStorage` where destination is `uploads/` and filename is prepended with `Date.now()` and whitespace replaced by underscores. Implements `fileFilter` restricting mime types to `application/pdf`, `image/jpeg`, `image/png`, and `image/jpg`. Sets `limits: { fileSize: 5 * 1024 * 1024 }` (5 MB).
- **Used by**: `backend/routes/recordRoutes.js`.

#### `backend/models/User.js`
- **Purpose**: Mongoose model defining system user accounts.
- **Contents**:
  - Fields: `name` (String, required), `email` (String, required, unique, lowercase, regex match), `password` (String, required, min 6, `select: false`), `role` (String, enum: `admin`, `doctor`, `patient`, default: `doctor`), `timestamps: true`.
  - Middleware: Pre-save hook hashing password via `bcrypt.hash(this.password, 10)` if modified.
  - Instance Method: `comparePassword(candidatePassword)` using `bcrypt.compare`.
  - Virtual: `displayLabel` returning `${name} (${role})`.
- **Used by**: `backend/controllers/authController.js`, `backend/middleware/authMiddleware.js`.

#### `backend/models/Patient.js`
- **Purpose**: Mongoose model defining patient demographic and clinical records.
- **Contents**:
  - Fields: `name`, `age` (0-150), `gender` (`Male`, `Female`, `Other`), `contact` (10-digit regex), `address`, `bloodGroup` (enum with empty string fallback), `medicalHistory` (Array of Strings), `assignedDoctor` (ObjectId ref `Doctor`), `isAdmitted` (Boolean, default false), `user` (ObjectId ref `User`, default null), `timestamps: true`.
  - Indexes: Text index on `name`, single field index on `isAdmitted`, sparse index on `user`.
  - Virtual: `ageCategory` returning `'Minor'`, `'Adult'`, or `'Senior'`.
  - Middleware: Post-`findOneAndDelete` hook logging deletion.
- **Used by**: `backend/controllers/patientController.js`, `backend/controllers/appointmentController.js`, `backend/controllers/recordController.js`, `backend/controllers/dashboardController.js`.

#### `backend/models/Doctor.js`
- **Purpose**: Mongoose model defining physician credentials and profiles.
- **Contents**:
  - Fields: `name`, `specialization`, `contact` (10-digit regex), `email` (unique, regex match), `experience` (Number, min 0), `isAvailable` (Boolean, default true), `user` (ObjectId ref `User`), `timestamps: true`.
  - Indexes: Compound index on `{ name: 1, specialization: 1 }`.
  - Virtual: `experienceLabel` returning formatted experience string.
- **Used by**: `backend/controllers/doctorController.js`, `backend/controllers/dashboardController.js`.

#### `backend/models/Appointment.js`
- **Purpose**: Mongoose model for scheduling patient consultations with doctors.
- **Contents**:
  - Fields: `patient` (ObjectId ref `Patient`, required), `doctor` (ObjectId ref `Doctor`, required), `date` (Date, required), `reason` (String, default: 'General Checkup'), `status` (enum: `pending`, `confirmed`, `completed`, `cancelled`, default: `pending`), `notes` (String), `timestamps: true`.
  - Indexes: Index on `status: 1`.
- **Used by**: `backend/controllers/appointmentController.js`, `backend/controllers/dashboardController.js`.

#### `backend/models/MedicalRecord.js`
- **Purpose**: Mongoose model representing clinical diagnostic encounters and lab attachments.
- **Contents**:
  - Fields: `patient` (ObjectId ref `Patient`, required), `doctor` (ObjectId ref `Doctor`, required), `diagnosis` (String, required), `prescription` (String), `notes` (String), `reportFile` (String, default null), `reportFileName` (String, default null), `timestamps: true`.
- **Used by**: `backend/controllers/recordController.js`.

#### `backend/controllers/authController.js`
- **Purpose**: Implements registration, login, and token verification business logic.
- **Contents**:
  - `generateToken(id)`: signs JWT with 7-day expiration using `process.env.JWT_SECRET`.
  - `register`: validates request, checks duplicate email, creates User, returns user data and JWT token.
  - `login`: validates request, fetches user with explicit password selection, compares password via `comparePassword()`, returns user data and JWT.
  - `getMe`: returns currently authenticated user profile from `req.user`.
- **Used by**: `backend/routes/authRoutes.js`.

#### `backend/controllers/patientController.js`
- **Purpose**: Patient CRUD operations, search, pagination, and cache invalidation.
- **Contents**:
  - `getPatients`: supports query filters `name` (regex search), `isAdmitted` (boolean), pagination (`page`, `limit`), populates `assignedDoctor`.
  - `getPatientById`: retrieves patient by ID, populates `assignedDoctor`.
  - `createPatient`: validates inputs, creates record, invalidates Redis key `dashboard_stats`.
  - `updatePatient`: updates record, validates inputs, invalidates Redis key `dashboard_stats`.
  - `deletePatient`: deletes patient (restricted to admin), invalidates Redis key `dashboard_stats`.
- **Used by**: `backend/routes/patientRoutes.js`.

#### `backend/controllers/doctorController.js`
- **Purpose**: Doctor directory CRUD operations.
- **Contents**: `getDoctors` (with optional `specialization` and `available` filters), `getDoctorById`, `createDoctor` (admin only), `updateDoctor` (admin only), `deleteDoctor` (admin only).
- **Used by**: `backend/routes/doctorRoutes.js`.

#### `backend/controllers/appointmentController.js`
- **Purpose**: Appointment scheduling and role-scoped retrieval.
- **Contents**:
  - `getAppointments`: if role is `patient`, looks up `Patient.findOne({ user: req.user._id })` and scopes query to `query.patient = myPatient._id`. Supports status filtering and pagination. Populates patient and doctor details.
  - `getAppointmentById`: fetches single appointment; checks that `patient` role users cannot access records belonging to other patients.
  - `createAppointment`: validates inputs and creates appointment (admin and doctor only).
  - `updateAppointment`: updates status and notes (admin and doctor only).
  - `deleteAppointment`: removes appointment record (admin and doctor only).
- **Used by**: `backend/routes/appointmentRoutes.js`.

#### `backend/controllers/recordController.js`
- **Purpose**: Diagnostic record management and Multer file attachment downloads.
- **Contents**:
  - `getRecords`: if role is `patient`, scopes records to linked patient ID; otherwise supports `?patientId=` query filter. Populates patient and doctor fields.
  - `getRecordById`: retrieves single medical record.
  - `createRecord`: receives fields plus optional `req.file` from Multer; saves `reportFile` (disk filename) and `reportFileName` (original uploaded name).
  - `updateRecord`: updates record fields and updates file if new file uploaded.
  - `deleteRecord`: deletes record document from MongoDB.
  - `downloadFile`: serves uploaded physical files from `uploads/` directory using Express `res.download()`.
- **Used by**: `backend/routes/recordRoutes.js`.

#### `backend/controllers/dashboardController.js`
- **Purpose**: Aggregates clinic operational statistics with Redis caching.
- **Contents**:
  - Checks Redis key `dashboard_stats` via `getCache()`. Returns cached object immediately with `fromCache: true` if present.
  - If cache miss, performs parallel queries: `Patient.countDocuments()`, `Patient.countDocuments({ isAdmitted: true })`, `Doctor.countDocuments()`, `Appointment.countDocuments()`, `Appointment.countDocuments({ status: 'pending' })`, `Appointment.countDocuments({ status: 'completed' })`, and MongoDB aggregation pipeline `Patient.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }])`.
  - Sets Redis cache for 60 seconds via `setCache('dashboard_stats', stats, 60)`. Returns JSON with `fromCache: false`.
- **Used by**: `backend/routes/dashboardRoutes.js`.

#### `backend/routes/*.js`
- **Purpose**: Route definitions mapping endpoints to controller actions and attaching middleware.
- **Files**:
  - `authRoutes.js`: POST `/register`, POST `/login`, GET `/me`.
  - `patientRoutes.js`: GET `/`, POST `/` (admin/doctor), GET `/:id`, PUT `/:id` (admin/doctor), DELETE `/:id` (admin).
  - `doctorRoutes.js`: GET `/`, POST `/` (admin), GET `/:id`, PUT `/:id` (admin), DELETE `/:id` (admin).
  - `appointmentRoutes.js`: GET `/`, POST `/` (admin/doctor), GET `/:id`, PUT `/:id` (admin/doctor), DELETE `/:id` (admin/doctor).
  - `recordRoutes.js`: GET `/`, POST `/` (admin/doctor + upload), GET `/:id`, PUT `/:id` (admin/doctor + upload), DELETE `/:id` (admin/doctor), GET `/download/:filename`.
  - `dashboardRoutes.js`: GET `/` (protected).

#### `backend/utils/nodeDemo.js` & `backend/utils/patientUtils.js`
- **Purpose**: Academic demonstration scripts illustrating Node.js core modules (Events, Streams, Buffers, FS, Path) and CommonJS module exporting/importing.
- **Used by**: Standalone demo executions; not required for core server runtime.

---

### 2.3 Frontend Source Files (`frontend/`)

#### `frontend/src/main.jsx`
- **Purpose**: Mounts the React application to the DOM root (`#root`).
- **Contents**: Imports React, ReactDOM, `BrowserRouter` from `react-router-dom`, `App` component, Bootstrap CSS (`bootstrap/dist/css/bootstrap.min.css`), and global `index.css`. Renders `<App />` within `<BrowserRouter>` inside `<React.StrictMode>`.

#### `frontend/src/App.jsx`
- **Purpose**: Top-level application component, layout container, and route registry.
- **Contents**:
  - Wraps the application in `<AuthProvider>`.
  - Defines `<AppLayout>` containing `<Sidebar />` and `<div className="main-content">`.
  - Sets up client-side routes:
    - Public: `/login`, `/register`.
    - Protected: `/dashboard`, `/patient-dashboard`, `/patients`, `/patients/new`, `/patients/:id`, `/patients/:id/edit`, `/doctors` (adminOnly), `/appointments`, `/records`.
    - Catch-all redirect to role-specific dashboard.

#### `frontend/src/services/api.js`
- **Purpose**: Centralized Axios HTTP client configuration and interceptors.
- **Contents**:
  - Base URL resolved from `import.meta.env.VITE_API_URL || '/api'`.
  - Request interceptor: reads `carebase_token` from `localStorage` and appends `Authorization: Bearer <token>`.
  - Response interceptor: catches HTTP 401, clears `carebase_token` and `carebase_user` from `localStorage`, and redirects window to `/login`.
- **Used by**: All page components and `AuthContext`.

#### `frontend/src/context/AuthContext.jsx`
- **Purpose**: Global authentication state management using React Context and `useReducer`.
- **Contents**:
  - Maintains state: `user`, `token`, `loading`, `error`.
  - Hydrates state from `localStorage` on component mount (`carebase_token`, `carebase_user`).
  - Exposes actions: `login(email, password)`, `register(name, email, password, role)`, `logout()`, `clearError()`.
  - Custom hook: `useAuth()` to consume authentication state across the component tree.
- **Used by**: `App.jsx`, `ProtectedRoute.jsx`, `Sidebar.jsx`, `Topbar.jsx`, `Login.jsx`, `Register.jsx`.

#### `frontend/src/hooks/useFetch.js`
- **Purpose**: Reusable custom hook for performing GET requests with automated loading, data, and error state tracking.
- **Contents**: Manages `data`, `loading`, and `error` states. Provides memoized `fetchData(params)` via `useCallback`.
- **Used by**: Available as a reusable data retrieval hook.

#### `frontend/src/components/`
- **`ProtectedRoute.jsx`**: Redirects unauthenticated users to `/login`. Evaluates `adminOnly` prop; if true and user is not admin, redirects to `/dashboard`. Displays centered spinner while auth state is resolving (`loading: true`).
- **`Sidebar.jsx`**: Responsive left-hand navigation panel. Displays role-tailored links:
  - Patient role sees: *My Dashboard*, *Appointments*, *Medical Records*, *Logout*.
  - Doctor role sees: *Dashboard*, *All Patients*, *Add Patient*, *Appointments*, *Medical Records*, *Logout*.
  - Admin role additionally sees: *Doctors* (doctor management).
- **`Topbar.jsx`**: Displays page title, user role badge (e.g. `DOCTOR`, `ADMIN`, `PATIENT`), and user's full name.
- **`Pagination.jsx`**: Renders previous, numbered page buttons, and next controls based on `page` and `pages` props.
- **`ErrorAlert.jsx`**: Dismissible Bootstrap alert component for displaying server or client validation error messages.
- **`Spinner.jsx`**: Reusable loading indicator with customizable loading message.

#### `frontend/src/pages/`
- **`Login.jsx`**: Form for user email and password; client-side validation; calls `login()` from `AuthContext`; routes user to role-specific dashboard upon success.
- **`Register.jsx`**: Form capturing `name`, `email`, `role` (doctor, admin, patient), `password`, `confirmPassword`. Checks password match and minimum length; calls `register()`.
- **`Dashboard.jsx`**: Clinical and hospital overview dashboard. Displays 6 stat cards, Redis cache hit alert banner, patient gender distribution table, and appointment summary.
- **`PatientDashboard.jsx`**: Dedicated portal for users with the `patient` role. Displays personal profile card, medical history badges, appointment list, and diagnostic records table.
- **`Patients.jsx`**: Paginated patient directory. Features search by name, filtering by admission status (`All`, `Admitted`, `Outpatient`), patient deletion (Admin only), and quick link to individual patient dossier.
- **`PatientDetail.jsx`**: Detailed dossier of an individual patient displaying full contact details, age category virtual, assigned doctor, and clinical notes.
- **`PatientForm.jsx`**: Multi-field form for creating or editing patient profiles with client-side validation (10-digit phone, age range, mandatory fields) and dropdown doctor assignment.
- **`Doctors.jsx`**: Doctor roster table and inline modal/form for creating and editing doctor profiles. Accessible only to Admins.
- **`Appointments.jsx`**: Appointment scheduling table. Allows filtering by status (`pending`, `confirmed`, `completed`, `cancelled`), booking new appointments with doctor and patient dropdown selectors, updating status, and canceling appointments.
- **`Records.jsx`**: Medical diagnostic records view. Displays diagnoses, doctor notes, prescription summaries, and links to download uploaded reports (`/api/records/download/:filename`). Includes file upload input with real-time upload progress tracking.

#### Dead/Unused Starter Files in Frontend
- `frontend/src/main.ts` & `frontend/src/counter.ts`: Leftover template files from initial Vite boilerplate setup. `index.html` references `main.jsx`, meaning `main.ts` and `counter.ts` are never imported or executed in the live bundle.
- `frontend/src/style.css`: Unreferenced stylesheet from starter template.
- `frontend/src/assets/hero.png` & `frontend/src/assets/typescript.svg`: Starter template demo assets unused by application components.

