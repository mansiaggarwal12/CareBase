# CareBase — Back End Engineering II: Syllabus-to-Code Mapping Guide

> This document maps every topic from the **Back End Engineering-II** syllabus to the exact files and approximate line numbers where it is implemented in the CareBase project.

---

## Chapter 1: Introduction to Node.js and JavaScript

### ES6+ Features

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Arrow functions | `backend/controllers/authController.js` | 1–80 | All controller exports use arrow functions: `export const register = async (req, res) => {...}` |
| Arrow functions | `backend/middleware/authMiddleware.js` | 1–40 | `export const protect = async (req, res, next) => {...}` |
| Destructuring (object) | `backend/controllers/authController.js` | 10–15 | `const { name, email, password, role, phone } = req.body;` |
| Destructuring (object) | `backend/controllers/doctorController.js` | 15–20 | `const { page = 1, limit = 10, search } = req.query;` |
| Destructuring (array) | `backend/controllers/dashboardController.js` | 20–50 | `const [users, doctors, patients, appointments] = await Promise.all([...])` |
| Spread operator | `backend/controllers/userController.js` | 30–50 | `const updatedUser = { ...req.body, updatedAt: new Date() }` |
| Rest parameters | `backend/middleware/roleMiddleware.js` | 1–15 | `export const authorize = (...roles) => (req, res, next) => {...}` |
| Template literals | `backend/utils/logger.js` | 20–40 | `` logger.info(`Server running on port ${PORT}`) `` |
| Template literals | `backend/config/db.js` | 15–25 | `` logger.info(`MongoDB connected: ${conn.connection.host}`) `` |
| Default parameters | `backend/controllers/doctorController.js` | 15 | `const { page = 1, limit = 10, search = '' } = req.query;` |
| Optional chaining | `backend/middleware/authMiddleware.js` | 10–15 | `token = req.headers.authorization?.split(' ')[1]` |
| Nullish coalescing | `backend/config/redis.js` | 20–25 | `const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379'` |
| Array methods (map/filter) | `backend/controllers/dashboardController.js` | 40–60 | Mapping aggregation results |
| Computed property names | `backend/controllers/doctorController.js` | 25–35 | Dynamic filter: `const filter = search ? { $or: [...] } : {}` |

### Promises and Async/Await

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| async/await | `backend/controllers/authController.js` | 5–80 | All 4 controller functions are async |
| async/await | `backend/controllers/appointmentController.js` | 1–120 | Every controller uses async/await |
| async/await | `backend/config/db.js` | 5–25 | `const connectDB = async () => { await mongoose.connect(...) }` |
| Promise.all | `backend/controllers/dashboardController.js` | 20–45 | Parallel DB queries with `await Promise.all([...])` |
| Error handling with try/catch | `backend/utils/asyncHandler.js` | 1–10 | `return async (req,res,next) => { try { await fn(...) } catch(e) { next(e) } }` |
| Chained promises | `backend/controllers/authController.js` | 25–35 | `await user.save()` then `await Doctor.create(...)` sequentially |

### Node.js Global Objects

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `process.env` | `backend/server.js` | 1–20 | `const PORT = process.env.PORT \|\| 5000` |
| `process.env` | `backend/config/db.js` | 8 | `mongoose.connect(process.env.MONGO_URI)` |
| `process.exit()` | `backend/config/db.js` | 20–25 | `process.exit(1)` on DB connection failure |
| `process.exit()` | `backend/server.js` | 25–30 | Graceful shutdown on unhandled rejection |
| `__dirname` | `backend/app.js` | 15–20 | `path.join(__dirname, 'uploads')` for static files |
| `__filename` | `backend/utils/logger.js` | 5–10 | Used in log format context |

### Node.js Modules (ES Modules)

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `import` statements | `backend/server.js` | 1–8 | `import app from './app.js'; import connectDB from './config/db.js'` |
| `export default` | `backend/config/db.js` | 25 | `export default connectDB` |
| `export const` (named exports) | `backend/controllers/authController.js` | 5, 25, 55, 70 | Each controller function is a named export |
| `export default` (router) | `backend/routes/authRoutes.js` | 20 | `export default router` |
| `"type": "module"` | `backend/package.json` | 5 | Enables ES Module syntax across the project |

### package.json

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `scripts` field | `backend/package.json` | 6–12 | `start`, `dev`, `seed`, `test` scripts |
| `dependencies` | `backend/package.json` | 14–30 | express, mongoose, bcryptjs, jsonwebtoken, etc. |
| `devDependencies` | `backend/package.json` | 31–38 | nodemon, jest |
| `"type": "module"` | `backend/package.json` | 5 | ESM flag |
| `engines` field | `backend/package.json` | 40 | `"node": ">=20.0.0"` |

---

## Chapter 2: Node.js Core Modules

### File System Module

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `fs.mkdirSync` | `backend/middleware/uploadMiddleware.js` | 10–20 | Creates `uploads/` directory if it doesn't exist |
| `fs.existsSync` | `backend/middleware/uploadMiddleware.js` | 10–15 | Checks if upload directory exists before creating |
| `fs.mkdirSync` | `backend/seeds/seed.js` | 5–10 | Ensures log directory exists: `fs.mkdirSync('./logs', {recursive:true})` |
| `fs.unlinkSync` | `backend/controllers/documentController.js` | 60–70 | Deletes physical file on document record removal |
| `import fs` | `backend/middleware/uploadMiddleware.js` | 1 | `import fs from 'fs'` |

### Path Module

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `path.join` | `backend/app.js` | 15–20 | `path.join(__dirname, '../uploads')` for static serving |
| `path.extname` | `backend/middleware/uploadMiddleware.js` | 25–30 | `path.extname(file.originalname)` for extension validation |
| `path.resolve` | `backend/utils/logger.js` | 10–15 | Resolving log file path: `path.resolve('logs/app.log')` |
| `import path` | `backend/app.js` | 3 | `import path from 'path'` |
| `fileURLToPath` + `__dirname` | `backend/app.js` | 5–10 | `const __dirname = path.dirname(fileURLToPath(import.meta.url))` (ESM workaround) |

### HTTP Module

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `http.createServer` | `backend/server.js` | 10–15 | `const server = http.createServer(app)` |
| `server.listen` | `backend/server.js` | 15–20 | `server.listen(PORT, () => logger.info(...))` |
| `import http` | `backend/server.js` | 2 | `import http from 'http'` |
| HTTP status codes | `backend/controllers/*.js` | throughout | `res.status(200)`, `res.status(201)`, `res.status(404)` |

### Events and EventEmitter

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Mongoose connection events | `backend/config/db.js` | 15–30 | `mongoose.connection.on('connected', ...)` |
| `disconnected` event | `backend/config/db.js` | 25–30 | `mongoose.connection.on('disconnected', () => logger.warn(...))` |
| `error` event | `backend/config/db.js` | 30–35 | `mongoose.connection.on('error', (err) => logger.error(...))` |
| `process` events | `backend/server.js` | 25–40 | `process.on('unhandledRejection', ...)`, `process.on('SIGTERM', ...)` |

### Streams and Buffers

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Multer disk storage (write stream) | `backend/middleware/uploadMiddleware.js` | 15–35 | `multer.diskStorage({ destination, filename })` writes file as a stream |
| File upload stream | `backend/controllers/documentController.js` | 10–30 | `req.file` from Multer represents the processed stream |
| Winston write streams | `backend/utils/logger.js` | 20–35 | `transports.File` writes logs as a stream to `logs/app.log` |
| Buffer in file storage | `backend/middleware/uploadMiddleware.js` | 30–40 | Multer internally handles buffer-to-disk stream |

---

## Chapter 3: Express.js Framework

### Express Application Setup

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `express()` app creation | `backend/app.js` | 1–10 | `const app = express()` |
| `app.use(express.json())` | `backend/app.js` | 12 | JSON body parser middleware |
| `app.use(express.urlencoded())` | `backend/app.js` | 13 | URL-encoded body parser |
| `app.use(cors(...))` | `backend/app.js` | 15–22 | CORS configuration with `CLIENT_URL` |
| `app.use('/uploads', static)` | `backend/app.js` | 25 | Serving uploaded files statically |
| `export default app` | `backend/app.js` | 60 | App exported for server.js |

### Routing

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `express.Router()` | `backend/routes/authRoutes.js` | 1–5 | `const router = express.Router()` |
| `router.get/post/put/patch/delete` | `backend/routes/appointmentRoutes.js` | 1–30 | All HTTP method handlers defined on router |
| Mounting routes | `backend/app.js` | 30–50 | `app.use('/api/auth', authRoutes)` etc. for all 8 route modules |
| Route chaining | `backend/routes/doctorRoutes.js` | 10–25 | `router.route('/').get(...).post(...)` |
| Modular routes | `backend/routes/*.js` | all | Each module has its own router file |

### Middleware

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Application-level middleware | `backend/app.js` | 12–28 | `app.use(cors())`, `app.use(express.json())` |
| Router-level middleware | `backend/routes/userRoutes.js` | 5–20 | `router.use(protect)` applied to all user routes |
| Custom middleware | `backend/middleware/authMiddleware.js` | 1–45 | `protect` middleware verifying JWT |
| Custom middleware | `backend/middleware/roleMiddleware.js` | 1–20 | `authorize(...roles)` role guard |
| Third-party middleware | `backend/app.js` | 15, 20 | `cors`, `express-validator` via `validationMiddleware` |
| Error-handling middleware | `backend/middleware/errorMiddleware.js` | 1–40 | 4-argument `(err, req, res, next)` global error handler |

### Route Parameters

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `:id` route param | `backend/routes/doctorRoutes.js` | 15 | `router.get('/:id', getDoctorById)` |
| `:id` route param | `backend/routes/appointmentRoutes.js` | 20 | `router.patch('/:id/status', protect, authorize('doctor','admin'), updateStatus)` |
| `req.params.id` | `backend/controllers/doctorController.js` | 55 | `const doctor = await Doctor.findById(req.params.id)` |
| Nested params | `backend/routes/appointmentRoutes.js` | 20 | `/:id/status` — composite param route |

### Query Parameters

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Pagination | `backend/controllers/doctorController.js` | 15–50 | `const { page=1, limit=10 } = req.query; skip = (page-1)*limit` |
| Search filtering | `backend/controllers/doctorController.js` | 20–30 | `search` query builds `$or` MongoDB filter |
| Role filtering | `backend/controllers/userController.js` | 15–25 | `const { role } = req.query; if (role) filter.role = role` |
| Status filtering | `backend/controllers/appointmentController.js` | 20–35 | `const { status } = req.query; if(status) filter.status = status` |
| `req.query` | `backend/controllers/*.js` | throughout | Standard Express query parsing |

### Error Handling Middleware

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Global error handler | `backend/middleware/errorMiddleware.js` | 1–40 | Catches all errors passed via `next(err)` |
| `ApiError` class | `backend/utils/ApiError.js` | 1–15 | Custom error with `statusCode` and `message` |
| `asyncHandler` | `backend/utils/asyncHandler.js` | 1–10 | Wraps async controllers to auto-call `next(err)` |
| 404 handler | `backend/app.js` | 55–60 | `app.use('*', (req,res) => res.status(404).json({...}))` |
| Mongoose CastError | `backend/middleware/errorMiddleware.js` | 15–20 | Converts invalid ObjectId to 400 response |
| Duplicate key (11000) | `backend/middleware/errorMiddleware.js` | 22–28 | Converts MongoDB duplicate error to 409 |

### Static Files

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `express.static` | `backend/app.js` | 25 | `app.use('/uploads', express.static(path.join(__dirname,'uploads')))` |
| Serving uploaded files | `backend/app.js` | 25 | Files at `/uploads/filename` are publicly accessible |

---

## Chapter 4: RESTful API Development

### REST Principles

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Resource-based URLs | `backend/routes/*.js` | all | `/api/doctors`, `/api/appointments`, `/api/prescriptions` |
| Stateless | `backend/middleware/authMiddleware.js` | 1–45 | JWT carries all auth state; no server sessions |
| Uniform interface | `backend/routes/*.js` | all | Consistent CRUD over HTTP methods |
| Layered system | `backend/app.js` | all | Middleware layers before controllers |
| Separation of concerns | `backend/routes/`, `controllers/`, `models/` | — | Routes → Controllers → Models pattern |
| Resource nesting | `backend/routes/appointmentRoutes.js` | 20 | `/:id/status` for sub-resource action |

### HTTP Methods

| Method | File | Lines (approx.) | Implementation Detail |
|--------|------|:---:|----------------------|
| `GET` | `backend/routes/doctorRoutes.js` | 10, 15 | List and retrieve doctors |
| `POST` | `backend/routes/authRoutes.js` | 5, 10 | Register and login |
| `PUT` | `backend/routes/doctorRoutes.js` | 20 | Full update of doctor profile |
| `PATCH` | `backend/routes/appointmentRoutes.js` | 20 | Partial update: status change |
| `DELETE` | `backend/routes/userRoutes.js` | 25 | Soft-delete user |
| All 5 methods | `backend/routes/appointmentRoutes.js` | 1–35 | Most complete demonstration |

### HTTP Status Codes

| Code | File | Lines (approx.) | Usage |
|------|------|:---:|-------|
| `200 OK` | `backend/controllers/authController.js` | 65 | Successful login, getMe |
| `201 Created` | `backend/controllers/authController.js` | 40 | Successful registration |
| `400 Bad Request` | `backend/middleware/validationMiddleware.js` | 10–20 | Validation errors |
| `401 Unauthorized` | `backend/middleware/authMiddleware.js` | 20–30 | Missing or invalid JWT |
| `403 Forbidden` | `backend/middleware/roleMiddleware.js` | 10–15 | Insufficient role |
| `404 Not Found` | `backend/controllers/doctorController.js` | 60 | Doctor not found by ID |
| `409 Conflict` | `backend/middleware/errorMiddleware.js` | 22–28 | Duplicate appointment slot |
| `500 Server Error` | `backend/middleware/errorMiddleware.js` | 35–40 | Unhandled server errors |

### JSON Response Format

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Standardized response | `backend/controllers/authController.js` | 38–45 | `res.status(201).json({ success: true, data: { user, token } })` |
| Success wrapper | `backend/controllers/*.js` | throughout | All responses: `{ success: true, data: {...}, message: '...' }` |
| Error wrapper | `backend/middleware/errorMiddleware.js` | 35–40 | `{ success: false, message: err.message }` |
| Paginated response | `backend/controllers/doctorController.js` | 45–55 | `{ success: true, data: doctors, pagination: { page, limit, total, pages } }` |

---

## Chapter 5: Database Integration with MongoDB

### MongoDB Connection

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Mongoose connect | `backend/config/db.js` | 8–15 | `await mongoose.connect(process.env.MONGO_URI)` |
| Connection options | `backend/config/db.js` | 10–14 | `useNewUrlParser`, `useUnifiedTopology` etc. |
| Connection events | `backend/config/db.js` | 15–35 | `connected`, `disconnected`, `error` events |
| Graceful retry | `backend/config/db.js` | 18–25 | Logs host on success, exits on failure |

### Mongoose ODM

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Schema definition | `backend/models/User.js` | 5–45 | `new mongoose.Schema({ name, email, ... })` |
| Model creation | `backend/models/User.js` | 70 | `const User = mongoose.model('User', userSchema)` |
| Model export | `backend/models/*.js` | last line | `export default User` etc. |
| `mongoose.Types.ObjectId` | `backend/models/Doctor.js` | 5 | `userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }` |

### Schema Design

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| String with constraints | `backend/models/User.js` | 8–12 | `name: { type: String, required: true, trim: true }` |
| Enum validation | `backend/models/User.js` | 20–22 | `role: { type: String, enum: ['admin','doctor','patient'] }` |
| Default values | `backend/models/User.js` | 23 | `isActive: { type: Boolean, default: true }` |
| Nested objects | `backend/models/Doctor.js` | 30–38 | `availability: [{ day: String, startTime: String, endTime: String }]` |
| Array of strings | `backend/models/Patient.js` | 25 | `medicalHistory: [String]` |
| Array of objects | `backend/models/Prescription.js` | 15–25 | `medicines: [{ name, dosage, frequency, duration }]` |
| Timestamps option | `backend/models/*.js` | last schema arg | `{ timestamps: true }` |
| `select: false` | `backend/models/User.js` | 16 | `password: { ..., select: false }` — hidden from queries |

### CRUD Operations

| Operation | File | Lines (approx.) | Implementation Detail |
|-----------|------|:---:|----------------------|
| Create | `backend/controllers/authController.js` | 25–40 | `await User.create({ name, email, ... })` |
| Read (all) | `backend/controllers/doctorController.js` | 30–50 | `await Doctor.find(filter).populate('userId').skip(skip).limit(limit)` |
| Read (one) | `backend/controllers/doctorController.js` | 55–65 | `await Doctor.findById(id).populate('userId')` |
| Update | `backend/controllers/userController.js` | 55–70 | `await User.findByIdAndUpdate(id, body, { new: true, runValidators: true })` |
| Delete (soft) | `backend/controllers/userController.js` | 80–90 | `await User.findByIdAndUpdate(id, { isActive: false })` |
| Delete (hard) | `backend/controllers/documentController.js` | 60–75 | `await MedicalDocument.findByIdAndDelete(id)` |

### Mongoose Populate

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `.populate()` single | `backend/controllers/doctorController.js` | 55 | `.populate('userId', 'name email phone profileImage')` |
| `.populate()` multiple | `backend/controllers/appointmentController.js` | 30–40 | `.populate('patientId').populate('doctorId')` |
| Nested populate | `backend/controllers/appointmentController.js` | 35–45 | `.populate({ path: 'doctorId', populate: { path: 'userId' } })` |
| Selective fields | `backend/controllers/doctorController.js` | 55 | Second arg to populate: `'name email phone'` |

### Aggregation Pipelines

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `$group` | `backend/controllers/dashboardController.js` | 30–50 | Grouping appointments by status |
| `$match` | `backend/controllers/dashboardController.js` | 25–30 | Filtering before aggregation |
| `$count` | `backend/controllers/dashboardController.js` | 20–25 | Counting documents in pipeline |
| `$sort` | `backend/controllers/dashboardController.js` | 55–60 | Sorting recent appointments by date |
| `$lookup` | `backend/controllers/dashboardController.js` | 45–55 | Joining appointments with doctor/patient |
| `Promise.all` aggregations | `backend/controllers/dashboardController.js` | 20–60 | Parallel stat queries |

### Indexes

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Unique index (email) | `backend/models/User.js` | 12 | `email: { type: String, unique: true }` |
| Unique index (profile) | `backend/models/Doctor.js` | 5 | `userId: { type: ObjectId, unique: true }` |
| Compound unique index | `backend/models/Appointment.js` | 50–55 | `appointmentSchema.index({ doctorId:1, appointmentDate:1, appointmentTime:1 }, { unique:true })` — prevents double booking |
| Composite index | `backend/models/Appointment.js` | 57 | `appointmentSchema.index({ patientId:1, status:1 })` — query optimization |
| Compound index | `backend/models/Doctor.js` | 45 | `doctorSchema.index({ userId:1, specialization:1 })` |

### Middleware (Pre-save Hooks)

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `pre('save')` hook | `backend/models/User.js` | 50–60 | `userSchema.pre('save', async function(next) { if (!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 10); next(); })` |
| `this.isModified` | `backend/models/User.js` | 52 | Prevents re-hashing on non-password updates |
| Arrow function pitfall | `backend/models/User.js` | 50 | Uses regular `function` (not arrow) to access `this` |

### Virtuals

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Virtual field | `backend/models/User.js` | 63–67 | `userSchema.virtual('fullName').get(function() { return this.name; })` |
| Enabling virtuals in JSON | `backend/models/User.js` | 45–48 | `{ toJSON: { virtuals: true }, toObject: { virtuals: true } }` in schema options |

---

## Chapter 6: Authentication and Security

### JWT Authentication

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Token generation | `backend/utils/generateToken.js` | 1–10 | `jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn })` |
| Token verification | `backend/middleware/authMiddleware.js` | 15–25 | `jwt.verify(token, process.env.JWT_SECRET)` |
| Token in response | `backend/controllers/authController.js` | 38–45 | `const token = generateToken(user._id, user.role)` |
| Bearer extraction | `backend/middleware/authMiddleware.js` | 10–15 | `req.headers.authorization?.split(' ')[1]` |
| Decoded payload | `backend/middleware/authMiddleware.js` | 20–30 | `decoded.id` used to fetch full user |

### Password Hashing with bcrypt

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `bcrypt.hash` | `backend/models/User.js` | 55–58 | `this.password = await bcrypt.hash(this.password, 10)` |
| Salt rounds | `backend/models/User.js` | 57 | `10` rounds (computationally resistant) |
| `bcrypt.compare` | `backend/models/User.js` | 70–73 | `userSchema.methods.comparePassword = async (candidate) => bcrypt.compare(candidate, this.password)` |
| Called in login | `backend/controllers/authController.js` | 55–65 | `const isMatch = await user.comparePassword(password)` |

### Authentication Middleware

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `protect` middleware | `backend/middleware/authMiddleware.js` | 1–45 | Full JWT verification flow |
| Token missing | `backend/middleware/authMiddleware.js` | 10–13 | Throws 401 `ApiError` if no token |
| Token invalid | `backend/middleware/authMiddleware.js` | 22–28 | Catches `jwt.verify` error → 401 |
| `req.user` attachment | `backend/middleware/authMiddleware.js` | 32–36 | Attaches full user to request object |

### Role-Based Authorization

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `authorize` middleware | `backend/middleware/roleMiddleware.js` | 1–18 | Returns middleware checking `req.user.role` against allowed roles |
| Rest params for roles | `backend/middleware/roleMiddleware.js` | 1 | `(...roles) =>` accepts multiple role args |
| `includes` check | `backend/middleware/roleMiddleware.js` | 10 | `if (!roles.includes(req.user.role)) throw new ApiError(403, '...')` |

### Protected Routes

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Auth + role stacked | `backend/routes/userRoutes.js` | 5–25 | `router.get('/', protect, authorize('admin'), getAllUsers)` |
| Auth only | `backend/routes/authRoutes.js` | 15 | `router.get('/me', protect, getMe)` |
| Public route | `backend/routes/doctorRoutes.js` | 10 | `router.get('/', getAllDoctors)` — no middleware |
| Patient-only | `backend/routes/appointmentRoutes.js` | 10 | `router.post('/', protect, authorize('patient'), createAppointment)` |

### Input Validation

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Validation rules | `backend/validators/authValidator.js` | 1–40 | `body('email').isEmail()`, `body('password').isLength({ min: 6 })` |
| Validation rules | `backend/validators/appointmentValidator.js` | 1–30 | Date, time, reason field validation |
| Applying validators | `backend/routes/authRoutes.js` | 5–10 | `router.post('/register', validateRegister, validate, register)` |
| Checking results | `backend/middleware/validationMiddleware.js` | 1–20 | `validationResult(req)` → 400 if errors |
| `express-validator` | `backend/validators/*.js` | 1 | `import { body } from 'express-validator'` |

### CORS

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| CORS setup | `backend/app.js` | 15–22 | `app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))` |
| Allowed origin | `backend/app.js` | 17 | Reads from `CLIENT_URL` env var |
| Credentials support | `backend/app.js` | 18 | `credentials: true` for cookies |

---

## Chapter 7: Advanced Node.js and Full-Stack Concepts

### Redis Caching

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Redis connection | `backend/config/redis.js` | 1–30 | `new Redis(REDIS_URL)` with error handling; graceful fallback if unavailable |
| Cache GET | `backend/controllers/doctorController.js` | 20–30 | `const cached = await redis.get('all_doctors'); if (cached) return res.json(JSON.parse(cached))` |
| Cache SET | `backend/controllers/doctorController.js` | 50–55 | `await redis.set('all_doctors', JSON.stringify(result), 'EX', 300)` (5 min TTL) |
| Cache invalidation | `backend/controllers/doctorController.js` | 85–90 | `await redis.del('all_doctors')` on create/update/delete |
| Dashboard cache | `backend/controllers/dashboardController.js` | 15–20 | `const cached = await redis.get('dashboard_stats')` |
| TTL configuration | `backend/controllers/doctorController.js` | 52 | `'EX', 300` — 300 seconds = 5 minutes |
| Null-safe cache | `backend/config/redis.js` | 25–30 | Cache methods no-op if Redis connection failed |

### Winston Logging

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Logger creation | `backend/utils/logger.js` | 5–35 | `winston.createLogger({ level, format, transports })` |
| Console transport | `backend/utils/logger.js` | 20–25 | `new winston.transports.Console({ format: colorize+printf })` |
| File transport | `backend/utils/logger.js` | 26–30 | `new winston.transports.File({ filename: 'logs/app.log' })` |
| Error file transport | `backend/utils/logger.js` | 31–35 | `new winston.transports.File({ filename: 'logs/error.log', level: 'error' })` |
| Custom format | `backend/utils/logger.js` | 10–18 | `winston.format.printf(({ level, message, timestamp }) => ...)` |
| Logger usage | `backend/config/db.js` | 15–35 | `import logger from '../utils/logger.js'; logger.info(...)` |
| Logger usage | `backend/server.js` | 20 | `logger.info('Server running on port ...')` |
| Error logging | `backend/middleware/errorMiddleware.js` | 5 | `logger.error(err.stack)` |

### File Uploads with Multer

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Multer disk storage | `backend/middleware/uploadMiddleware.js` | 10–30 | `multer.diskStorage({ destination, filename })` |
| File filter | `backend/middleware/uploadMiddleware.js` | 32–42 | Filters by MIME type (images, PDFs) |
| File size limit | `backend/middleware/uploadMiddleware.js` | 44–47 | `limits: { fileSize: 5 * 1024 * 1024 }` (5MB) |
| Single upload | `backend/middleware/uploadMiddleware.js` | 50 | `export const uploadSingle = upload.single('file')` |
| Multer in route | `backend/routes/documentRoutes.js` | 10 | `router.post('/upload', protect, uploadSingle, uploadDocument)` |
| `req.file` access | `backend/controllers/documentController.js` | 10–20 | `const { filename, path: filePath } = req.file` |
| Unique filename | `backend/middleware/uploadMiddleware.js` | 22–28 | `Date.now() + '-' + Math.round(Math.random()*1e9) + ext` |

### Environment Variables

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| `.env.example` | `backend/.env.example` | 1–10 | Template showing all required variables |
| `dotenv` import | `backend/server.js` | 1 | `import 'dotenv/config'` (top of entry point) |
| Accessing vars | `backend/config/db.js` | 8 | `process.env.MONGO_URI` |
| Accessing vars | `backend/utils/generateToken.js` | 3–5 | `process.env.JWT_SECRET`, `process.env.JWT_EXPIRES_IN` |
| Fallback values | `backend/server.js` | 10 | `const PORT = process.env.PORT \|\| 5000` |
| Frontend env | `frontend/.env.example` | 1 | `VITE_API_URL=...` with VITE_ prefix |
| Frontend access | `frontend/src/api/axios.js` | 3 | `import.meta.env.VITE_API_URL` |

### Error Handling Patterns

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Custom error class | `backend/utils/ApiError.js` | 1–15 | `class ApiError extends Error { constructor(statusCode, message) { super(message); this.statusCode = statusCode } }` |
| `asyncHandler` HOF | `backend/utils/asyncHandler.js` | 1–10 | `const asyncHandler = (fn) => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next)` |
| Global error handler | `backend/middleware/errorMiddleware.js` | 1–45 | Catches all `next(err)` calls, formats response |
| Operational vs programmer errors | `backend/middleware/errorMiddleware.js` | 10–30 | Specific handlers for CastError, ValidationError, duplicate key |
| `next(err)` pattern | `backend/controllers/*.js` | throughout | `asyncHandler` automatically passes errors to `next` |

### Docker Containerization

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Backend Dockerfile | `backend/Dockerfile` | 1–30 | Multi-stage: `node:20-alpine` base, copy deps, `npm ci --only=production`, expose 5000 |
| Docker Compose | `docker-compose.yml` | 1–45 | Orchestrates backend + frontend + redis services |
| Service dependencies | `docker-compose.yml` | 18 | `depends_on: [redis]` for backend |
| Volume mounting | `docker-compose.yml` | 20 | `./backend/uploads:/app/uploads` persists uploaded files |
| Named volumes | `docker-compose.yml` | 42–44 | `redis_data:` for Redis persistence |
| Environment injection | `docker-compose.yml` | 8–17 | Environment variables via compose `environment:` block |
| Port mapping | `docker-compose.yml` | 6–7 | `"5000:5000"` host:container |
| Restart policy | `docker-compose.yml` | 22 | `restart: unless-stopped` |

### CI/CD with GitHub Actions

| Concept | File | Lines (approx.) | Implementation Detail |
|---------|------|:---:|----------------------|
| Workflow definition | `.github/workflows/ci.yml` | 1–60 | Full CI/CD pipeline definition |
| Trigger events | `.github/workflows/ci.yml` | 3–8 | `on: push: branches: [main, develop]` |
| Job matrix | `.github/workflows/ci.yml` | 10–55 | 3 jobs: backend-test, frontend-build, docker-build |
| Node.js setup | `.github/workflows/ci.yml` | 15–20 | `actions/setup-node@v4` with version 20 |
| npm caching | `.github/workflows/ci.yml` | 18–20 | `cache: 'npm'` accelerates dependency install |
| Conditional job | `.github/workflows/ci.yml` | 50–55 | `if: github.ref == 'refs/heads/main'` |
| Job dependency | `.github/workflows/ci.yml` | 48 | `needs: [backend-test, frontend-build]` |
| Working directory | `.github/workflows/ci.yml` | 23, 35 | `working-directory: ./backend` |

---

## Quick Reference: File-to-Chapter Mapping

| File | Primary Chapter |
|------|----------------|
| `server.js` | Ch 1 (Node globals, HTTP module) |
| `app.js` | Ch 3 (Express setup, routing, static files) |
| `config/db.js` | Ch 2 (Events), Ch 5 (MongoDB) |
| `config/redis.js` | Ch 7 (Redis caching) |
| `models/User.js` | Ch 5 (Schema, hooks, virtuals), Ch 6 (bcrypt) |
| `models/Appointment.js` | Ch 5 (Indexes, schema) |
| `controllers/authController.js` | Ch 1 (ES6, async/await), Ch 6 (JWT) |
| `controllers/doctorController.js` | Ch 4 (REST), Ch 5 (CRUD), Ch 7 (Redis) |
| `controllers/dashboardController.js` | Ch 5 (Aggregation), Ch 7 (Redis) |
| `middleware/authMiddleware.js` | Ch 3 (Middleware), Ch 6 (JWT) |
| `middleware/roleMiddleware.js` | Ch 3 (Middleware), Ch 6 (RBAC) |
| `middleware/errorMiddleware.js` | Ch 3 (Error handling), Ch 7 (Patterns) |
| `middleware/uploadMiddleware.js` | Ch 2 (fs, streams), Ch 7 (Multer) |
| `utils/logger.js` | Ch 7 (Winston) |
| `utils/generateToken.js` | Ch 6 (JWT) |
| `utils/ApiError.js` | Ch 7 (Error patterns) |
| `utils/asyncHandler.js` | Ch 7 (Error patterns) |
| `validators/*.js` | Ch 6 (Validation) |
| `routes/*.js` | Ch 3 (Routing), Ch 4 (REST) |
| `seeds/seed.js` | Ch 2 (fs module) |
| `Dockerfile` | Ch 7 (Docker) |
| `docker-compose.yml` | Ch 7 (Docker) |
| `.github/workflows/ci.yml` | Ch 7 (CI/CD) |
