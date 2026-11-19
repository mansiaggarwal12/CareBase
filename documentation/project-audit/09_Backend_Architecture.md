# 09. Backend Architecture and Server Implementation

This document provides a technical audit of the server-side architecture of **CareBase**, covering request processing pipelines, middleware orchestration, controller design, logging, error handling, and performance caching.

---

## 1. Server Architecture Overview

The CareBase backend is built on **Express.js v5.3.0** running on Node.js v20+, adhering to a layered controller-service-model pattern.

```
                           Incoming Client HTTP Request
                                       |
                                       v
                     +-----------------------------------+
                     |      CORS Middleware (cors)       |
                     +-----------------+-----------------+
                                       |
                                       v
                     +-----------------------------------+
                     |  Morgan HTTP Logger -> Winston    |
                     +-----------------+-----------------+
                                       |
                                       v
                     +-----------------------------------+
                     | Body Parsers (express.json / url) |
                     +-----------------+-----------------+
                                       |
                                       v
                     +-----------------------------------+
                     | Static Route Handler (/uploads)   |
                     +-----------------+-----------------+
                                       |
                                       v
                     +-----------------------------------+
                     | Custom Request Logger Middleware  |
                     +-----------------+-----------------+
                                       |
                                       v
                     +-----------------------------------+
                     | Express Router Layer (/api/*)     |
                     +-----------------+-----------------+
                                       |
        +------------------------------+------------------------------+
        |                              |                              |
        v                              v                              v
[ /api/auth ]                 [ /api/patients ]              [ /api/records ]
        |                              |                              |
        v                              v                              v
[ Auth Middleware ]           [ Auth & RBAC ]                [ Multer Upload ]
(protect / authorize)         (protect / authorize)          (upload.single)
        |                              |                              |
        v                              v                              v
[ Validation ]                [ Validation ]                 [ Controller ]
(express-validator)           (express-validator)                     |
        |                              |                              |
        v                              v                              v
[ Controller Logic ]          [ Controller Logic ]           [ Mongoose ODM ]
        |                              |                              |
        +------------------------------+------------------------------+
                                       |
                   (Success: res.json / Failure: next(err))
                                       |
                                       v
                     +-----------------------------------+
                     | Centralized Error Handler (last)  |
                     +-----------------+-----------------+
                                       |
                                       v
                           Formatted JSON Response
```

---

## 2. Middleware Pipeline Execution Order

Configured in `backend/server.js`:

1. **CORS Configuration**:
   ```javascript
   app.use(cors({
     origin: process.env.CLIENT_URL || 'http://localhost:3000',
     credentials: true,
   }));
   ```
2. **Morgan HTTP Request Logger**:
   Pipes Apache-style combined HTTP logs directly to Winston's info stream:
   ```javascript
   app.use(morgan('combined', {
     stream: { write: (message) => logger.info(message.trim()) },
   }));
   ```
3. **Body Parsers**:
   - `express.json()` for parsing JSON payloads.
   - `express.urlencoded({ extended: true })` for URL-encoded forms.
4. **Static File Serving**:
   Serves uploaded laboratory files directly from the local disk:
   ```javascript
   app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
   ```
5. **Custom Timestamp Request Logger**:
   Logs every inbound HTTP method and URL with an ISO timestamp:
   ```javascript
   app.use((req, res, next) => {
     logger.info(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
     next();
   });
   ```
6. **API Route Handlers**:
   Mounts module routers under `/api`.
7. **Health Check Endpoint**:
   `GET /api/health` returning `{ status: 'ok', message: 'CareBase API is running' }`.
8. **404 Catch-All Route**:
   Catches unmatched URLs and returns HTTP 404:
   ```javascript
   app.use((req, res) => {
     res.status(404).json({ message: `Route ${req.originalUrl} not found` });
   });
   ```
9. **Centralized Error Handling Middleware**:
   Terminal middleware intercepting any errors passed via `next(err)`.

---

## 3. Centralized Error Handling Strategy

Implemented in `backend/middleware/errorMiddleware.js`. In Express, error-handling middleware must declare exactly four parameters: `(err, req, res, next)`.

```javascript
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // 1. Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // 2. Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // 3. Mongoose Schema Validation Errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  // 4. JWT Token Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  // Log error via Winston
  logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method}`);

  // Send JSON response
  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
```

### Safety Features:
- Translates database-specific internal error codes into clean, safe user messages.
- Prevents database implementation details and connection strings from leaking to clients in production.
- Stack traces are only included in responses when `NODE_ENV === 'development'`.

---

## 4. Winston Logging Infrastructure

Configured in `backend/config/logger.js`:
- Automatically verifies and creates `backend/logs` directory using synchronous file system calls on startup.
- Configures Winston logger with JSON formatting, ISO timestamps, and stack tracing.
- Writes errors to `backend/logs/error.log`.
- Writes all logs to `backend/logs/combined.log`.
- Colorized console output is enabled in non-production environments.

---

## 5. Performance and Caching Layer (Redis)

Configured in `backend/config/redis.js`:
- Uses `ioredis` to manage connection to Redis key-value store.
- Configured with `lazyConnect: true` and `retryStrategy: () => null`. If Redis is not running locally, the application logs a warning and gracefully degrades without crashing.
- **Active Cache Usage**:
  - `GET /api/dashboard`: Looks up key `dashboard_stats`. If present, returns cached JSON immediately with `"fromCache": true`. If absent, computes metrics and stores them in Redis with a 60-second TTL.
  - **Cache Invalidation**: Whenever a patient is created, updated, or deleted, `deleteCache('dashboard_stats')` is invoked in `patientController.js`.

