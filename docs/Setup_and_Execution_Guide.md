# CareBase – Setup and Execution Guide

**CareBase: Patient Record and Healthcare Management System**  
**Course:** Back End Engineering-II (CS302 / BE-II)

---

## 1. System Prerequisites

Before running CareBase, ensure your workstation has the following tools installed:

| Tool | Minimum Version | Purpose in CareBase | Verification Command |
|---|---|---|---|
| **Node.js** | `v18.0.0` or higher (v20 recommended) | JavaScript runtime for backend and frontend tooling | `node -v` |
| **npm** | `v9.0.0` or higher | Dependency package management | `npm -v` |
| **Git** | `v2.30.0` or higher | Source control management | `git --version` |
| **MongoDB Atlas** | Cloud Tier (M0 Free Cluster) or Local MongoDB | NoSQL document database | Browser / Compass |
| **Redis** *(Optional)* | `v7.0` (Native or via Docker) | Performance caching for `/api/dashboard` | `redis-cli ping` |
| **Docker & Docker Compose** *(Optional)* | Docker Desktop `v24+` | Containerized multi-service deployment | `docker compose version` |

> [!NOTE]
> CareBase includes graceful fallback for Redis: if a Redis instance is not reachable, the system logs a notice and executes direct database queries without interruption.

---

## 2. MongoDB Atlas Configuration

1. **Sign in to MongoDB Atlas** at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. **Create a Free Cluster** (M0 Free tier) in your nearest AWS/GCP region.
3. **Configure Database Access (User Credentials)**:
   - Navigate to **Security > Database Access**.
   - Click **Add New Database User**.
   - Select **Password** authentication.
   - Enter a username (e.g., `carebase_admin`) and a secure password.
   - Assign the role **Read and write to any database**.
4. **Configure Network Access (IP Whitelist)**:
   - Navigate to **Security > Network Access**.
   - Click **Add IP Address**.
   - For academic evaluation/development, select **Allow Access From Anywhere** (`0.0.0.0/0`) or add your current external IP.
5. **Retrieve Connection URI**:
   - In the cluster dashboard, click **Connect > Drivers > Node.js**.
   - Copy the connection string. It will look like:
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/carebase?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with the database credentials created in Step 3.

---

## 3. Environment Variable Configuration

### 3.1 Backend Configuration (`backend/.env`)

Inspect `backend/.env.example` and create/verify `backend/.env`:

```ini
# MongoDB Connection String (Replace with your Atlas URI)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/carebase?retryWrites=true&w=majority

# JWT Encryption Secret (Must be a complex secret string in production)
JWT_SECRET=carebase_super_secret_jwt_key_2024

# Express Application Server Port
PORT=5000

# Environment Mode: development | production
NODE_ENV=development

# Allowed Frontend Client Origin for CORS
CLIENT_URL=http://localhost:3000

# Redis Cache Service Configuration (Optional)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

> [!CAUTION]
> Never commit real secrets or connection strings to public GitHub repositories. Keep `.env` included in `.gitignore`.

### 3.2 Frontend Configuration (`frontend/.env`)

Create/verify `frontend/.env`:

```ini
# Backend API Base URL
VITE_API_URL=http://localhost:5000/api
```

---

## 4. Local Installation & Startup

### Step 1: Install Backend Dependencies

Open PowerShell or terminal in the project root:

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

In a separate terminal or after backend installation:

```bash
cd ../frontend
npm install
```

### Step 3: Start the Backend Server

Inside the `backend` directory:

```bash
# Development mode (auto-reload on file change)
npm run dev
```

**Expected Terminal Output:**
```
[info]: CareBase server running on port 5000 in development mode
Server running at http://localhost:5000
MongoDB Connected: cluster0-shard-00-00.xxxx.mongodb.net
```
*(If Redis is running locally, it will also log `Redis connected`. If not, it will display a warning: `Redis not available — caching disabled`, and continue operating safely).*

### Step 4: Start the Frontend Application

Inside the `frontend` directory:

```bash
npm run dev
```

**Expected Terminal Output:**
```
  VITE v8.3.5  ready in 240 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

Open your browser and navigate to **`http://localhost:3000`**.

---

## 5. Creating the First Administrator Account

Because the system implements strict Role-Based Access Control (RBAC), specific operations (such as managing Doctors or deleting Patients) require an **admin** user.

You can initialize your first administrator in either of two ways:

### Method A: Via API Request (Recommended)
Send a `POST` request to `http://localhost:5000/api/auth/register` using Postman, cURL, or Thunder Client:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Super Administrator",
    "email": "admin@carebase.local",
    "password": "AdminPassword123!",
    "role": "admin"
  }'
```

### Method B: Via the CareBase Registration Page
1. Navigate to `http://localhost:3000/register`.
2. Fill out your Name, Email, Password.
3. Select **Role: System Administrator (Full Access)** from the dropdown.
4. Click **Create Account**.
5. The application will log you in automatically, store your JWT in `localStorage`, and redirect you to the **Dashboard**.

---

## 6. Verifying the Implementation & Running Checks

### 6.1 Backend Syntax Verification
Run Node's internal syntax parser across all modules to verify zero syntax errors:

```bash
cd backend
node --check server.js
node --check config/db.js
node --check config/logger.js
node --check config/redis.js
node --check controllers/authController.js
node --check controllers/patientController.js
node --check controllers/doctorController.js
node --check controllers/appointmentController.js
node --check controllers/recordController.js
node --check controllers/dashboardController.js
```

### 6.2 Running Core Node.js Demonstrations (Chapter 2)
The project includes a standalone script demonstrating Node.js EventEmitter, Streams, Buffers, Path, and FS:

```bash
cd backend
node utils/nodeDemo.js
```

### 6.3 Frontend Production Build Validation
Verify that the TypeScript and JSX compilation succeeds cleanly without bundler errors:

```bash
cd frontend
npm run build
```
*(Artifacts will compile into `frontend/dist/` ready for Nginx production deployment).*

---

## 7. Running with Docker & Docker Compose (Optional / DevOps)

If Docker Desktop is installed, you can spin up the entire multi-tier system (Express backend, Nginx frontend, Redis cache) in one command:

1. Ensure your `backend/.env` contains your active `MONGO_URI` and `JWT_SECRET`.
2. In the root directory containing `docker-compose.yml`, run:

```bash
docker compose up --build -d
```

3. Verify running containers:
```bash
docker compose ps
```
- Frontend will be accessible at: `http://localhost:80`
- Backend API will be accessible at: `http://localhost:5000/api`
- Redis will run on internal port `6379`.

To view container logs:
```bash
docker compose logs -f backend
```

To stop all services:
```bash
docker compose down
```

---

## 8. Common Troubleshooting Scenarios

### Scenario 1: `EADDRINUSE: address already in use :::5000`
- **Cause:** Another process is already bound to port 5000.
- **Resolution:**
  - Find the PID:
    ```powershell
    Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess
    ```
  - Terminate the process:
    ```powershell
    Stop-Process -Id <PID> -Force
    ```
  - Or change `PORT=5001` in `backend/.env` and `frontend/vite.config.js`.

### Scenario 2: `MongooseServerSelectionError: connection timed out`
- **Cause:** MongoDB Atlas IP access list is blocking your current machine.
- **Resolution:** Log in to MongoDB Atlas > **Network Access** > Add your current public IP or set to `0.0.0.0/0`. Verify username and password in `MONGO_URI`.

### Scenario 3: `CORS Error / Preflight Blocked`
- **Cause:** Frontend origin does not match `CLIENT_URL` in `backend/.env`.
- **Resolution:** Confirm that `CLIENT_URL=http://localhost:3000` matches the Vite dev server port.

### Scenario 4: Uploads directory permission error
- **Cause:** File system lacking write permission for uploads folder.
- **Resolution:** CareBase automatically creates `backend/uploads/` via `fs.mkdirSync()` on startup. Ensure the operating system user has write privileges to the `backend/` directory.

### Scenario 5: `500 - TypeError: next is not a function - /api/auth/register`
- **Cause:** Mongoose 9.x changed async middleware behavior. Pre-save hooks defined as `async function (next)` receive a `SaveOptions` object as the first parameter rather than a callback function, causing calls to `next()` to throw `TypeError: next is not a function`.
- **Resolution:** In `backend/models/User.js`, use native async function signature without `next`: `userSchema.pre('save', async function () { if (!this.isModified('password')) return; this.password = await bcrypt.hash(this.password, 10); });`. Never pass or call `next` in async Mongoose 9 pre-hooks.
