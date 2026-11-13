# CareBase – Course Syllabus Coverage Matrix

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Academic Year:** 2026–2027 (Third Year Computer Science & Engineering)  
**Project Name:** CareBase – Patient Record and Healthcare Management System  
**System Architecture:** Monolithic MERN with Selective Microservices/DevOps Demonstrations

---

## 1. Classification Methodology

To maintain absolute academic integrity, coverage status is categorized into five distinct tiers:

- **Implemented:** Fully functional in the active production code of CareBase, used directly by the application frontend and backend.
- **Demonstrated:** Implemented as a functional standalone utility or code demonstration specifically created to fulfill course syllabus practicals (e.g., core Node.js low-level APIs).
- **Explained:** Documented conceptually with architectural rationale, trade-offs, and comparison against monolithic architectures in the technical and academic reports.
- **Partial:** Partially integrated or operational under specific environment conditions (e.g., Redis caching operational when server is available, bypassed when absent).
- **Not Covered:** Not implemented or addressed in the current scope.

---

## 2. Comprehensive Syllabus Coverage Matrix

### Chapter 1: Web Basics & JavaScript Foundations

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 1.1 | **HTML Structure & Semantics** | Implemented | `frontend/index.html`, all JSX views | Semantic elements (`<header>`, `<nav>`, `<main>`, `<table>`, `<form>`) across all UI pages. | None |
| 1.2 | **CSS Styling & Responsive Design** | Implemented | `frontend/src/index.css` | Custom design system variables, glassmorphism card elevation, mobile grid layouts. | None |
| 1.3 | **Git / GitHub Version Control** | Implemented | `.gitignore`, `.github/workflows/ci.yml` | Strict gitignore rules, structured branch commits, GitHub Actions automation. | None |
| 1.4 | **JavaScript DOM Manipulation** | Implemented | React virtual DOM in all components | Declarative state-driven DOM reconciliation in React 18+. | None |
| 1.5 | **ES6+ Language Features** | Implemented | All backend and frontend code | Destructuring (`const { name, email } = req.body`), arrow functions, template literals, spread operators (`...state`). | None |
| 1.6 | **Asynchronous JavaScript** | Implemented | All Express controllers & React pages | Native `async`/`await` pattern with clean `try/catch/next(error)` error propagation. | None |
| 1.7 | **Fetch API & XMLHttpRequest** | Implemented | `frontend/src/pages/Records.jsx`, `frontend/src/services/api.js` | Direct `XMLHttpRequest` used in `Records.jsx` for granular upload progress tracking; Axios used in `api.js`. | None |
| 1.8 | **JavaScript Promises** | Implemented | `frontend/src/pages/PatientDetail.jsx` | Concurrent data aggregation using `Promise.all([api.get(...), api.get(...)])` to load patient and medical records in parallel. | None |
| 1.9 | **NPM Package Management** | Implemented | `backend/package.json`, `frontend/package.json` | Modular dependency resolution with lockfile reproducibility (`package-lock.json`). | None |
| 1.10 | **Node.js Basics** | Implemented | `backend/server.js`, `backend/utils/nodeDemo.js` | Modular architecture, event-driven startup, asynchronous non-blocking runtime. | None |
| 1.11 | **CommonJS Modules** | Implemented | Entire backend directory | `require()` and `module.exports` utilized consistently across all backend modules. | None |
| 1.12 | **Package.json Configuration** | Implemented | `backend/package.json`, `frontend/package.json` | Configured scripts (`start`, `dev`, `build`, `preview`), devDependencies vs dependencies. | None |

---

### Chapter 2: Node.js Core Concepts

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 2.1 | **Node.js Environment & Execution** | Implemented | `backend/server.js` | Process execution via `node server.js` and development watch mode. | None |
| 2.2 | **REPL & Global Objects** | Demonstrated | `backend/utils/nodeDemo.js` | Programmatic inspection of `__dirname`, `__filename`, `process.version`, `process.platform`. | None |
| 2.3 | **Event Loop Architecture** | Explained | Academic Report Ch. 4, Technical Guide Sec. I | Detailed breakdown of Event Loop phases (Timers, I/O callbacks, Poll, Check, Close). | None |
| 2.4 | **require vs import Paradigms** | Implemented | `backend/` vs `frontend/` | Backend demonstrates CommonJS (`require`); Frontend demonstrates ES Modules (`import`). | None |
| 2.5 | **File System (fs) Module** | Implemented | `backend/config/logger.js`, `backend/middleware/uploadMiddleware.js`, `backend/utils/nodeDemo.js` | Directory existence check and creation (`fs.existsSync`, `fs.mkdirSync`), synchronous and stream file operations. | None |
| 2.6 | **Path Module** | Implemented | `backend/config/logger.js`, `backend/middleware/uploadMiddleware.js`, `backend/controllers/recordController.js` | Path manipulation using `path.join()`, `path.extname()`, `path.basename()`. | None |
| 2.7 | **Streams & Buffers** | Demonstrated | `backend/utils/nodeDemo.js` | Implementation of `Readable` stream with `data`/`end` event listeners and binary `Buffer.from()` allocation. | None |
| 2.8 | **HTTP Module** | Explained & Implemented | `backend/server.js` | Express application wrapped over native Node.js HTTP server primitives. | None |
| 2.9 | **Server, Request, and Response** | Implemented | All Express controllers | Direct handling of HTTP `req` (params, query, body, headers) and `res` (json, status, download). | None |
| 2.10 | **Events & EventEmitter** | Demonstrated | `backend/utils/nodeDemo.js` | Custom subclass `HospitalEventEmitter` handling `patientAdmitted` and `appointmentBooked` events. | Can be wired to real-time notifications in future scope. |
| 2.11 | **Node Error Handling** | Implemented | `backend/middleware/errorMiddleware.js`, `server.js` | Global catch for `unhandledRejection`, centralized Express error handling middleware. | None |
| 2.12 | **NPM Scripts & Lifecycle** | Implemented | `backend/package.json` | Execution scripts `"start": "node server.js"`, `"dev": "node --watch server.js"`. | None |

---

### Chapter 3: Advanced JavaScript & UI Components

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 3.1 | **Advanced async/await with Error Handling** | Implemented | All Express controllers | Clean `try/catch/next(error)` pattern preventing server hanging on promise rejection. | None |
| 3.2 | **Fetch API / Axios HTTP Client** | Implemented | `frontend/src/services/api.js` | Axios instance configured with base URL, JWT request interceptor, and 401 response interceptor. | None |
| 3.3 | **JSON Parsing & Serialization** | Implemented | `backend/server.js`, `localStorage` | `express.json()`, `JSON.stringify()`, `JSON.parse()` in AuthContext and Redis client. | None |
| 3.4 | **Bootstrap 5 UI Grid & Components** | Implemented | `frontend/src/pages/`, `frontend/src/components/` | Bootstrap responsive grid (`container-fluid`, `row`, `col-md-*`), buttons, badges, tables, alerts. | None |
| 3.5 | **Component-Scoped CSS Styling** | Implemented | `frontend/src/index.css` | Custom styling enhancements, badge variants, and layout flexbox wrappers. | None |
| 3.6 | **Reusable UI Components** | Implemented | `frontend/src/components/` | Standalone reusable components: `Spinner`, `ErrorAlert`, `Pagination`, `Sidebar`, `Topbar`. | None |

---

### Chapter 4: Express.js & Authentication

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 4.1 | **Express Server Initialization** | Implemented | `backend/server.js` | Express app creation, middleware chaining, port listening. | None |
| 4.2 | **Middleware Architecture** | Implemented | `backend/server.js` | Application-level, router-level, error-handling, and built-in middleware. | None |
| 4.3 | **Modular Routing** | Implemented | `backend/routes/*.js` | Express `Router()` instances separating concern into 6 domain route files. | None |
| 4.4 | **Route Parameters** | Implemented | `patientRoutes.js`, `recordRoutes.js` | Dynamic routing via `:id` and `:filename`. | None |
| 4.5 | **Query Parameters** | Implemented | `patientController.js`, `appointmentController.js` | Dynamic filtering and pagination (`?name=`, `?isAdmitted=`, `?status=`, `?page=`, `?limit=`). | None |
| 4.6 | **Request Body Parsing** | Implemented | `backend/server.js` | `express.json()` and `express.urlencoded({ extended: true })`. | None |
| 4.7 | **REST API Architecture** | Implemented | All controllers and routes | Proper HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) with resource-oriented URIs. | None |
| 4.8 | **CRUD Operations** | Implemented | All 5 database entities | Complete Create, Read, Update, Delete across User, Patient, Doctor, Appointment, Record. | None |
| 4.9 | **HTTP Status Codes** | Implemented | All Express controllers | Exact semantic codes: 200, 201, 400, 401, 403, 404, 500. | None |
| 4.10 | **Centralized Error Middleware** | Implemented | `backend/middleware/errorMiddleware.js` | 4-parameter error handler parsing Mongoose CastError, duplicate keys (11000), ValidationErrors. | None |
| 4.11 | **Custom Request Logging Middleware** | Implemented | `backend/server.js` | Custom middleware logging ISO timestamp, HTTP method, and URL path via Winston. | None |
| 4.12 | **Input Validation & Sanitization** | Implemented | `backend/routes/*.js` | `express-validator` chains validating string lengths, email patterns, integers, enums. | None |
| 4.13 | **JSON Web Token (JWT) Authentication** | Implemented | `backend/controllers/authController.js`, `backend/middleware/authMiddleware.js` | JWT signing with 7-day expiration (`jwt.sign`) and stateless verification (`jwt.verify`). | None |
| 4.14 | **Password Hashing with Salt Rounds** | Implemented | `backend/models/User.js` | `bcryptjs.hash(password, 10)` in Mongoose pre-save middleware and `comparePassword()` method. | None |
| 4.15 | **Route Protection Middleware** | Implemented | `backend/middleware/authMiddleware.js` | `protect` function checking Bearer token and attaching `req.user`. | None |
| 4.16 | **Role-Based Access Control (RBAC)** | Implemented | `backend/middleware/authMiddleware.js`, `backend/controllers/patientController.js`, `backend/controllers/appointmentController.js`, `backend/controllers/recordController.js` | Three roles: `admin` (full access), `doctor` (clinical management), `patient` (own records only). `authorize('admin','doctor')` guards write routes; patient-scope filtering enforced in each controller. | None |
| 4.17 | **Multipart File Upload Handling** | Implemented | `backend/middleware/uploadMiddleware.js`, `backend/controllers/recordController.js` | Multer disk storage, unique timestamp prefixing, MIME type filtering (PDF/Images), 5 MB cap. | None |

---

### Chapter 5: MongoDB & Mongoose ODM

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 5.1 | **MongoDB Atlas Cloud Setup** | Implemented | `backend/config/db.js` | Cloud connection string handling, connection pooling, and connection lifecycle events. | None |
| 5.2 | **Mongoose Document Schemas** | Implemented | `backend/models/*.js` | Strict schema declarations for User, Patient, Doctor, Appointment, MedicalRecord. | None |
| 5.3 | **Schema-Level Validation** | Implemented | `backend/models/*.js` | `required`, `enum`, `min`, `max`, `minlength`, `match` regex validation. | None |
| 5.4 | **Document Referencing & Populate** | Implemented | `Patient.js`, `Appointment.js`, `MedicalRecord.js` | Normalized relationships using `ObjectId` and `ref`, populated dynamically via `.populate()`. | None |
| 5.5 | **MongoDB Aggregation Pipelines** | Implemented | `backend/controllers/dashboardController.js` | Multi-stage pipeline using `$group`, `$sum`, and `$cond` for statistical metrics and gender counts. | None |
| 5.6 | **Database Indexing** | Implemented | `models/Patient.js`, `models/Doctor.js`, `models/Appointment.js` | Text index on `Patient.name`, single-field index on `Appointment.status`, compound index on Doctor. | None |
| 5.7 | **Compound Indexes** | Implemented | `backend/models/Doctor.js` | `doctorSchema.index({ name: 1, specialization: 1 })` optimizing multi-key search. | None |
| 5.8 | **Mongoose Middleware (Hooks)** | Implemented | `models/User.js`, `models/Patient.js` | `pre('save')` for password hashing; `post('findOneAndDelete')` for deletion logging. | None |
| 5.9 | **Virtual Properties** | Implemented | `User.js`, `Patient.js`, `Doctor.js` | Virtual getters: `User.displayLabel`, `Doctor.experienceLabel`, `Patient.ageCategory`. | None |
| 5.10 | **Embedding vs. Referencing Trade-offs** | Implemented | `models/Patient.js` vs `models/Appointment.js` | Embedded array for `medicalHistory: [String]`; Referencing for Doctor and Patient ObjectIds. | None |
| 5.11 | **ODM Database Error Translation** | Implemented | `backend/middleware/errorMiddleware.js` | Intercepts CastError (bad ObjectId), 11000 (duplicate), and ValidationError into friendly JSON. | None |

---

### Chapter 6: React Frontend Architecture

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 6.1 | **JSX Syntax & Rendering** | Implemented | All `.jsx` files in `frontend/src/` | Declarative UI markup compiling through Vite React SWC/Babel plugin. | None |
| 6.2 | **Functional Components** | Implemented | All components & pages | 100% modern functional components with zero legacy class components. | None |
| 6.3 | **Props & Component Composition** | Implemented | `Sidebar`, `Topbar`, `Spinner`, `ErrorAlert`, `Pagination` | Reusable component abstractions receiving typed inputs and event callbacks. | None |
| 6.4 | **useState Hook** | Implemented | All React pages | Form inputs, loading flags, filter options, active tabs, and modals. | None |
| 6.5 | **useEffect Hook** | Implemented | `Dashboard.jsx`, `Patients.jsx`, `Appointments.jsx`, `Records.jsx` | Lifecycle side-effects, API invocation on mount and query dependency updates. | None |
| 6.6 | **useContext Hook** | Implemented | `frontend/src/context/AuthContext.jsx` | Global user authentication state access via custom `useAuth()` hook. | None |
| 6.7 | **useReducer Hook** | Implemented | `frontend/src/context/AuthContext.jsx` | Complex state machine managing `LOGIN_SUCCESS`, `LOGOUT`, `SET_LOADING`, `SET_ERROR`. | None |
| 6.8 | **Custom React Hooks** | Implemented | `frontend/src/hooks/useFetch.js` | Generic reusable data fetching hook encapsulating state, loading, and error lifecycle. | None |
| 6.9 | **Controlled Form Components** | Implemented | `PatientForm.jsx`, `Login.jsx`, `Register.jsx` | Two-way form binding synchronizing DOM input values with React state. | None |
| 6.10 | **Conditional Rendering** | Implemented | All pages | Dynamic display of spinners, role-based action buttons, empty states, and alerts. | None |
| 6.11 | **Lists, Iteration & React Keys** | Implemented | All table & list views | Unique `_id` key attributes in `.map()` iterations across patients, appointments, doctors. | None |
| 6.12 | **Client-Side Routing (React Router v6/v7)** | Implemented | `frontend/src/App.jsx` | `BrowserRouter`, `Routes`, `Route`, `Navigate`, `useNavigate`, `useParams`. | None |
| 6.13 | **Route Parameters & Navigation** | Implemented | `frontend/src/App.jsx`, `PatientDetail.jsx` | Dynamic segment matching `/patients/:id` and program navigation via `useNavigate()`. | None |
| 6.14 | **Nested & Protected Layouts** | Implemented | `frontend/src/App.jsx`, `ProtectedRoute.jsx` | Protected wrapper enforcing JWT session validation before rendering children. | None |

---

### Chapter 7: Full-Stack Integration

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 7.1 | **Client-Server Integration** | Implemented | Full stack | Bidirectional REST communication between Vite client (port 3000) and Express (port 5000). | None |
| 7.2 | **Cross-Origin Resource Sharing (CORS)** | Implemented | `backend/server.js` | Configured `cors()` middleware with explicit origin whitelist and credentials support. | None |
| 7.3 | **Environment Variables Isolation** | Implemented | `backend/.env`, `frontend/.env` | Complete separation of backend secrets (`JWT_SECRET`, `MONGO_URI`) and public frontend env (`VITE_API_URL`). | None |
| 7.4 | **Vite Reverse Proxy** | Implemented | `frontend/vite.config.js` | Configured dev proxy redirecting `/api` traffic to `http://localhost:5000`. | None |
| 7.5 | **Client-Side Token Persistence** | Implemented | `AuthContext.jsx`, `api.js` | `localStorage` persistence of token and user identity, rehydrated upon page reload. | None |
| 7.6 | **Protected Route Guards** | Implemented | `frontend/src/components/ProtectedRoute.jsx` | Redirects unauthenticated visitors to `/login` and non-admin users away from `/doctors`. | None |
| 7.7 | **Full-Stack CRUD Workflows** | Implemented | Entire application | End-to-end data creation, retrieval, modification, and removal across all entities. | None |
| 7.8 | **File Upload with Live Progress** | Implemented | `frontend/src/pages/Records.jsx` | `xhr.upload.onprogress` calculates percentage computation bound to visual progress bar. | None |
| 7.9 | **Server-Side Pagination & Filtering** | Implemented | `backend/controllers/patientController.js`, `frontend/src/components/Pagination.jsx` | MongoDB `.skip()` and `.limit()` coupled to reusable pagination controls. | None |

---

### Chapter 8: DevOps & Enterprise Engineering

| # | Syllabus Topic | Status | Relevant File(s) | Implementation Evidence & Code References | Remaining Work / Notes |
|---|---|---|---|---|---|
| 8.1 | **Microservices Architecture (Concept)** | Explained | Academic Report Ch. 4, Technical Guide Sec. I | Rationale for monolithic vs microservices, boundary decomposition, and latency trade-offs. | Conceptual syllabus topic |
| 8.2 | **API Gateway Pattern (Concept)** | Explained | Academic Report Ch. 4, Technical Guide Sec. I | Reverse proxying, unified authentication, rate limiting, and request routing concepts. | Conceptual syllabus topic |
| 8.3 | **Service Discovery (Concept)** | Explained | Academic Report Ch. 4, Technical Guide Sec. I | Dynamic IP resolution, registry patterns (Consul/Eureka/DNS), health check mechanisms. | Conceptual syllabus topic |
| 8.4 | **HTTP Request Logging (Morgan)** | Implemented | `backend/server.js` | Standard Apache 'combined' format logged directly into Winston logger stream. | None |
| 8.5 | **Enterprise Application Logging (Winston)** | Implemented | `backend/config/logger.js` | Multi-transport logging (console + daily rotating files: `logs/error.log` and `logs/combined.log`). | None |
| 8.6 | **In-Memory Caching (Redis)** | Implemented / Partial | `backend/config/redis.js`, `backend/controllers/dashboardController.js` | `ioredis` client with 60-second TTL caching for dashboard metrics and automatic invalidation on writes. | Gracefully falls back when Redis daemon is inactive. |
| 8.7 | **Cache-Aside Strategy** | Implemented | `backend/controllers/dashboardController.js` | Check cache first -> Return if found -> Fetch DB if absent -> Store in cache -> Return. | None |
| 8.8 | **Docker Containerization (Backend)** | Implemented | `backend/Dockerfile` | Production Node 20 Alpine container with layer-cached `package.json` install. | None |
| 8.9 | **Docker Containerization (Frontend)** | Implemented | `frontend/Dockerfile` | Multi-stage Dockerfile: Node 20 build stage compiling to static assets, Nginx Alpine serving stage. | None |
| 8.10 | **Multi-Container Orchestration** | Implemented | `docker-compose.yml` | Multi-service stack uniting `carebase-backend`, `carebase-frontend`, and `carebase-redis`. | None |
| 8.11 | **Continuous Integration (CI/CD)** | Implemented | `.github/workflows/ci.yml` | Automated GitHub Actions workflow testing backend syntax, building React bundle, and validating Docker images. | None |

---

## 3. Analysis of Conceptual vs. Practical Topics

The Back End Engineering-II syllabus contains both practical programming requirements and high-level enterprise architecture topics:

1. **Practical Modules (100% Implemented):**
   - Node.js server, Express routing, middleware, RESTful API design.
   - MongoDB Atlas connectivity, Mongoose schemas, relationships, indexes, aggregations.
   - Authentication (JWT), password security (bcrypt), input validation, file uploads (Multer).
   - React frontend, hooks, context API, client routing, Bootstrap UI.

2. **Enterprise Architecture Topics (Addressed Conceptually):**
   - **Microservices Architecture:** CareBase is intentionally engineered as a clean monolithic architecture, exactly as recommended in university coursework to prevent unnecessary distributed systems complexity (distributed transactions, network latency, split-brain scenarios). The academic report provides a comparative study of how CareBase's modules would be split into microservices (Auth Service, Patient Service, Appointment Service) in an enterprise setting.
   - **API Gateway & Service Discovery:** Explained in the context of routing traffic between microservices, contrasting with CareBase's Express router and Vite proxy setup.

3. **DevOps & Infrastructure (Demonstrated & Functional):**
   - Logging (Morgan + Winston) is fully operational in code.
   - Redis caching is fully written and operational with graceful fallback.
   - Docker containerization is fully configured with multi-stage builds and Compose orchestration.
   - CI/CD automation is fully configured via GitHub Actions.

---

## 4. Uncovered Topics & Recommended Low-Effort Action Plan

| Syllabus Topic | Current Level | Reason for Current Status | Minimum Action Required if Evaluator Requests Code |
|---|---|---|---|
| **Automated Unit Testing (Jest/Mocha)** | Syntax/Build verified in CI | Automated unit test suite not written to prioritize full-stack CRUD features. | Add `supertest` and a simple 15-line test in `tests/health.test.js` asserting `GET /api/health` returns status 200. |
| **API Rate Limiting** | Explained in Security Chapter | Express rate-limiter not in current dependencies. | Run `npm install express-rate-limit` and add `app.use(rateLimit({ windowMs: 15*60*1000, max: 100 }))` in `server.js`. |
| **WebSocket / Socket.io** | Out of syllabus core scope | Express REST polling currently used for updates. | Add a basic WebSocket connection in `server.js` emitting an event when a new appointment is booked. |
