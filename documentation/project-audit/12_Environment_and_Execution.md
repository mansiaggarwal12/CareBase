# 12. Environment and Execution Guide

This document provides complete instructions for configuring, building, running, and troubleshooting **CareBase** in local development and containerized environments.

---

## 1. System Requirements

- **Node.js**: Version `20.x` or higher (verified with Node 20 LTS).
- **npm**: Version `10.x` or higher.
- **MongoDB**: Active MongoDB database (local instance or MongoDB Atlas cluster).
- **Redis (Optional)**: Redis server running on port `6379` (for dashboard caching). If Redis is not available, the application runs normally with caching disabled.
- **Docker & Docker Compose (Optional)**: For containerized execution.

---

## 2. Environment Variables Configuration

### 2.1 Backend Environment Configuration (`backend/.env`)
Create a file named `.env` inside the `backend/` directory based on `backend/.env.example`:

| Variable Name | Required | Default / Example Value | Purpose |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `5000` | Port on which Express server listens |
| `NODE_ENV` | Yes | `development` | Runtime environment (`development` or `production`) |
| `MONGO_URI` | **Yes** | `mongodb+srv://<user>:<pwd>@cluster0...` | MongoDB connection connection string |
| `JWT_SECRET` | **Yes** | `carebase_jwt_secret_key_change_in_production` | Secret key used to sign and verify JSON Web Tokens |
| `CLIENT_URL` | No | `http://localhost:3000` | Whitelisted origin for CORS requests |
| `REDIS_HOST` | No | `127.0.0.1` | Hostname or IP of Redis server (omit to disable Redis) |
| `REDIS_PORT` | No | `6379` | Port for Redis connection |

### 2.2 Frontend Environment Configuration (`frontend/.env`)
Create a file named `.env` inside the `frontend/` directory:

| Variable Name | Required | Default / Example Value | Purpose |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL`| No | `http://localhost:5000/api` | Base URL for Axios requests (defaults to `/api` proxy) |

---

## 3. Local Development Startup Instructions

### 3.1 Step 1: Install Dependencies
Open two separate terminal windows (one for backend, one for frontend).

**In Backend Terminal:**
```bash
cd backend
npm install
```

**In Frontend Terminal:**
```bash
cd frontend
npm install
```

### 3.2 Step 2: Start the Backend Server
```bash
cd backend
npm run dev
```
*Output expected:*
```
MongoDB Connected: <cluster_host>
CareBase server running on port 5000 in development mode
Server running at http://localhost:5000
```

### 3.3 Step 3: Start the Frontend Application
```bash
cd frontend
npm run dev
```
*Output expected:*
```
  VITE v8.3.5  ready in 240 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### 3.4 Step 4: Access the Application
Open a web browser and navigate to `http://localhost:3000`.

---

## 4. Containerized Execution via Docker Compose

CareBase provides complete container orchestration in `docker-compose.yml`.

### 4.1 Launch All Services
Ensure Docker Desktop or daemon is running, then execute from the repository root:
```bash
docker-compose up --build
```

### 4.2 Services Started
- **Backend**: Container `carebase-backend` running on port `5000`.
- **Frontend**: Container `carebase-frontend` (served via Nginx) running on port `80`.
- **Redis**: Container `carebase-redis` running on port `6379`.

### 4.3 Stopping Containers
```bash
docker-compose down
```

---

## 5. Build and Verification Commands

### Syntax Verification (Backend)
```bash
cd backend
node --check server.js
```

### Production Build (Frontend)
```bash
cd frontend
npm run build
```
Generates production assets into `frontend/dist/`.

