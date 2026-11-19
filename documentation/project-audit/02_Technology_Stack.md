# 02. Technology Stack and Dependency Analysis

This document provides a comprehensive technical audit of the programming languages, runtime environments, libraries, databases, and development tooling actually utilized across the **CareBase** project.

---

## 1. Backend Technology Stack

### 1.1 Core Runtime and Framework
- **Language**: JavaScript (CommonJS / Node.js standard modules).
- **Runtime Environment**: Node.js v20+ (Node LTS used in Docker and CI).
- **Web Application Framework**: Express.js version `5.3.0` (Express v5 modern release featuring native promise handling in middleware).
- **Server Configuration**: Node HTTP server initialized via Express, listening on port defined by `process.env.PORT` (defaults to `5000`).
- **API Architecture**: RESTful API design using JSON request/response bodies, HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Internal Server Error`), and multipart/form-data for file uploads.

### 1.2 Authentication and Security
- **JSON Web Tokens**: `jsonwebtoken` (`^9.0.3`) for stateless session token issuance and verification (HMAC SHA-256).
- **Password Hashing**: `bcryptjs` (`^3.0.3`) performing 10 salt rounds before database persistence.
- **Cross-Origin Resource Sharing**: `cors` (`^2.8.6`) configured with explicit origin whitelist (`CLIENT_URL` / `http://localhost:3000`) and `credentials: true`.

### 1.3 Validation and Input Handling
- **Request Validation**: `express-validator` (`^7.3.2`) validating parameter presence, email formatting, ISO-8601 dates, integer boundaries, and regex patterns for phone numbers.
- **Multipart Form and File Handling**: `multer` (`^2.5.0`) configured with custom disk storage, unique timestamp prefixes, and 5 MB size ceilings.

### 1.4 Logging and Diagnostics
- **Structured Logging**: `winston` (`^3.19.0`) configured with JSON formatting, timestamps, error stack tracing, file transports (`logs/error.log`, `logs/combined.log`), and conditional console colorization in development.
- **HTTP Request Logger**: `morgan` (`^1.12.1`) using `'combined'` Apache-style format piped directly into the Winston logging stream.

### 1.5 Database and Caching
- **Object Data Modeling (ODM)**: `mongoose` (`^9.11.4`) providing schema definition, schema-level validation, compound indexing, pre/post middleware hooks, and virtual properties.
- **Redis In-Memory Cache**: `ioredis` (`^6.0.0`) configured with lazy connection and custom retry termination strategy to prevent unhandled node crashes if Redis is inactive.

### 1.6 Environment and Process Management
- **Environment Management**: `dotenv` (`^18.0.9`) loading configuration from `.env`.
- **Development Tooling**: `nodemon` (`^3.1.14`) and Node native `--watch` (`node --watch server.js`).

### Backend Dependency Manifest (`backend/package.json`)

| Package Name | Version in Manifest | Actual Purpose in CareBase | Verification Status |
| :--- | :--- | :--- | :--- |
| `express` | `^5.3.0` | Core web framework, routing, JSON parsing | **Active & Essential** |
| `mongoose` | `^9.11.4` | MongoDB connection, schemas, queries | **Active & Essential** |
| `jsonwebtoken`| `^9.0.3` | JWT issuance in auth, verification in middleware | **Active & Essential** |
| `bcryptjs` | `^3.0.3` | Password hashing in `User.js` pre-save hook | **Active & Essential** |
| `cors` | `^2.8.6` | Cross-origin access control for frontend | **Active & Essential** |
| `dotenv` | `^18.0.9` | Loading environment variables from `.env` | **Active & Essential** |
| `express-validator` | `^7.3.2` | Validating auth, patient, doctor, appointment inputs | **Active & Essential** |
| `ioredis` | `^6.0.0` | In-memory caching client for dashboard statistics | **Active & Functional** |
| `morgan` | `^1.12.1` | HTTP request logging piped to Winston | **Active & Functional** |
| `multer` | `^2.5.0` | Handling file uploads for diagnostic records | **Active & Functional** |
| `winston` | `^3.19.0` | Multi-transport structured application logging | **Active & Functional** |
| `nodemon` (dev)| `^3.1.14` | Hot-reloading development server | **Dev Dependency** |

---

## 2. Frontend Technology Stack

### 2.1 Framework and Tooling
- **UI Framework**: React 18 (`react` & `react-dom` transitively via Vite bundle).
- **Bundler / Build Tool**: Vite (`^8.3.5`) with `@vitejs/plugin-react` (`^6.1.2`).
- **Language**: JavaScript (JSX - ECMAScript Modules `type: module`).
- **Note on TypeScript**: `typescript` (`~7.0.2`) and `tsconfig.json` are present in `frontend/package.json` due to an initial Vite template initialization, but the application is written entirely in React JSX (`.jsx`).

### 2.2 Routing and Navigation
- **Routing Engine**: `react-router-dom` (`^7.18.5`) utilizing `BrowserRouter`, `Routes`, `Route`, `Navigate`, `NavLink`, `useNavigate`, and `useParams`.

### 2.3 State Management
- **Global State**: React Context API (`createContext`) paired with `useReducer` in `AuthContext.jsx` for user authentication, session tokens, and loading states.
- **Local State**: Native React hooks (`useState`, `useEffect`, `useCallback`, `useRef`).
- **Data Fetching Abstraction**: Custom hook `useFetch.js` providing centralized data loading and error states.

### 2.4 HTTP and API Client
- **HTTP Client**: `axios` (`^1.21.0`).
- **Interceptors**:
  - Request Interceptor: Automatically attaches Bearer token from `localStorage`.
  - Response Interceptor: Catches HTTP 401 Unauthorized responses, clears session storage, and redirects to `/login`.

### 2.5 Styling and UI Components
- **CSS Framework**: Bootstrap 5 (`bootstrap` `^5.3.8`).
- **Component Wrapper**: `react-bootstrap` (`^2.10.10`).
- **Custom Theming**: Custom stylesheet (`frontend/src/index.css`) defining sidebar layout, modern clean cards, stat badges, responsive tables, and typography.

### Frontend Dependency Manifest (`frontend/package.json`)

| Package Name | Version in Manifest | Actual Purpose in CareBase | Verification Status |
| :--- | :--- | :--- | :--- |
| `react-router-dom` | `^7.18.5` | Client-side routing, protected routes, redirects | **Active & Essential** |
| `axios` | `^1.21.0` | HTTP requests to backend REST API | **Active & Essential** |
| `bootstrap` | `^5.3.8` | Core UI CSS styling and grid system | **Active & Essential** |
| `react-bootstrap` | `^2.10.10` | Bootstrap React components (modals, forms) | **Active & Available** |
| `@vitejs/plugin-react` | `^6.1.2` | Fast Refresh and JSX transformation | **Active Build Tool** |
| `vite` | `^8.3.5` | Dev server, HMR, and production bundler | **Active Build Tool** |
| `typescript` (dev) | `~7.0.2` | Present in package.json; unused by JSX code | **Template Remnant** |

---

## 3. Database Technology and Configuration

- **Database Engine**: MongoDB.
- **Hosting / Deployment Target**: MongoDB Atlas (Cloud) or local MongoDB instance via connection string URI.
- **Configuration**:
  - Connection URI passed via `process.env.MONGO_URI`.
  - Schema modeling via Mongoose 9.
  - Connection establishes gracefully with error handling and termination on unhandled connection failure.
- **Collections**:
  1. `users` (mapped to `User` model).
  2. `patients` (mapped to `Patient` model).
  3. `doctors` (mapped to `Doctor` model).
  4. `appointments` (mapped to `Appointment` model).
  5. `medicalrecords` (mapped to `MedicalRecord` model).

---

## 4. Containerization and Infrastructure

### 4.1 Docker Configuration
- **Backend Dockerfile (`backend/Dockerfile`)**:
  - Base Image: `node:20-alpine`.
  - Layer caching: copies `package*.json` and runs `npm install --omit=dev`.
  - Directory preparation: creates `/app/uploads` and `/app/logs`.
  - Exposes port `5000`.
  - Command: `node server.js`.
- **Frontend Dockerfile (`frontend/Dockerfile`)**:
  - Multi-stage build:
    - Stage 1 (Build): `node:20-alpine`, installs all dependencies, runs `npm run build`.
    - Stage 2 (Production Server): `nginx:alpine`, copies `/app/dist` to `/usr/share/nginx/html`.
  - Exposes port `80`.
- **Docker Compose (`docker-compose.yml`)**:
  - Orchestrates `backend`, `frontend`, and `redis` (`redis:7-alpine`).
  - Implements persistent host-mounted volumes for uploads (`./backend/uploads:/app/uploads`) and logs (`./backend/logs:/app/logs`).

---

## 5. Summary of Unused or Extraneous Dependencies

1. **`frontend/src/main.ts` & `frontend/src/counter.ts`**: Remnants of default Vite starter. Can be safely ignored or cleaned up since `index.html` exclusively invokes `main.jsx`.
2. **`typescript` in `frontend/package.json`**: Present as a dev dependency, but the build script runs `tsc && vite build`. Because `tsconfig.json` includes `src`, `tsc` validates TypeScript configurations, but all operational code is written in `.jsx`.
3. **`backend/utils/nodeDemo.js`**: An educational script included for academic demonstration purposes (events, streams, buffers). It is not part of the active web service runtime.

