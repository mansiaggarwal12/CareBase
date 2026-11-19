# 04. Authentication and Authorization Flow Audit

This document traces the complete security lifecycle in **CareBase**, covering registration, password security, token issuance and verification, authorization middleware, session management, and frontend security boundaries.

---

## 1. Authentication Lifecycle Flowchart

```
[ Client: Register / Login Form ]
               |
               v (POST credentials)
[ Express: /api/auth/register OR /api/auth/login ]
               |
               +--> [ Validation: express-validator ]
               |         | (if fails -> 400 Bad Request)
               |
               +--> [ User Model: bcrypt compare/hash ]
               |         | (if invalid -> 401 Unauthorized)
               |
               +--> [ Controller: jwt.sign(id, JWT_SECRET, { expiresIn: '7d' }) ]
                         |
                         v (200/201 response: { _id, name, email, role, token })
[ Client: AuthContext.jsx ]
         |
         +--> Writes to localStorage ('carebase_token', 'carebase_user')
         |
         +--> Sets Axios Request Interceptor (Authorization: Bearer <token>)
         |
         v
[ Client Navigation: Role-Based Redirect ]
   - If role === 'patient'  -> Navigate to /patient-dashboard
   - If role !== 'patient'  -> Navigate to /dashboard
```

---

## 2. Password Handling and Hashing

- **Hashing Algorithm**: Blowfish-based `bcrypt` implemented via `bcryptjs`.
- **Salt Rounds**: 10 rounds (`await bcrypt.hash(this.password, 10)`).
- **Execution Point**: Implemented as a Mongoose pre-save lifecycle middleware in `backend/models/User.js`:
  ```javascript
  userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
  });
  ```
- **Security Guard**: `password` is configured with `select: false` in `User.js`, ensuring database queries (`find`, `findOne`) omit the password hash by default unless explicitly requested via `.select('+password')`.
- **Password Comparison**: Uses an instance method on the User model:
  ```javascript
  userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };
  ```

---

## 3. Token Generation and Structure

- **Library**: `jsonwebtoken` (`jwt.sign`).
- **Secret Key**: `process.env.JWT_SECRET`.
- **Token Payload**: Contains only the MongoDB user ObjectId:
  ```javascript
  const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  };
  ```
- **Expiration Policy**: Tokens expire after 7 days (`expiresIn: '7d'`). There is no refresh token mechanism; when expired, users must re-authenticate.

---

## 4. Backend Authentication Middleware (`protect`)

Located in `backend/middleware/authMiddleware.js`:

```javascript
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};
```

### Execution Steps:
1. Checks for the `Authorization` HTTP header starting with `Bearer `.
2. Extracts the token string following the space.
3. If token is missing, terminates request with `401 Unauthorized` (`Not authorized, no token provided`).
4. Verifies signature against `JWT_SECRET`.
5. Queries MongoDB to find the active user matching `decoded.id` (omitting password hash).
6. If the user was deleted from the database, returns `401 Unauthorized` (`User not found`).
7. Attaches the Mongoose document to `req.user` and calls `next()`.
8. Catches token expiration or signature tampering and returns `401 Unauthorized` (`Not authorized, invalid token`).

---

## 5. Role-Based Authorization Middleware (`authorize`)

Also located in `backend/middleware/authMiddleware.js`:

```javascript
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' is not authorized for this action`,
      });
    }
    next();
  };
};
```

### Execution Behavior:
- Accepts a variadic list of authorized roles (e.g., `authorize('admin')` or `authorize('admin', 'doctor')`).
- Inspects `req.user.role` (populated by `protect`).
- If the user's role is not included in the parameter list, immediately terminates the request with `403 Forbidden` and a descriptive JSON payload.
- If authorized, invokes `next()` to hand execution to the controller.

---

## 6. Frontend Authentication State Management

### 6.1 `AuthContext.jsx` Implementation
Global authentication state is managed via React Context and `useReducer`:

- **State Shape**:
  ```javascript
  {
    user: Object | null,
    token: String | null,
    loading: Boolean,
    error: String | null
  }
  ```
- **Session Persistence**:
  On component mount, an `useEffect` checks browser `localStorage`:
  ```javascript
  const savedToken = localStorage.getItem('carebase_token');
  const savedUser = localStorage.getItem('carebase_user');
  if (savedToken && savedUser) {
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: { user: JSON.parse(savedUser), token: savedToken }
    });
  }
  ```
- **Login Action**:
  Makes request to `/auth/login`, persists token and serialized user object to `localStorage`, dispatches `LOGIN_SUCCESS`, and returns `{ success: true, role }` to facilitate routing.
- **Logout Action**:
  Clears `carebase_token` and `carebase_user` from `localStorage` and resets state to `initialState`.

### 6.2 Axios Interceptors (`frontend/src/services/api.js`)
- **Request Interceptor**:
  Automatically injects the Bearer token into outgoing requests:
  ```javascript
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('carebase_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  ```
- **Response Interceptor (Automated Session Invalidation)**:
  Catches expired or invalid tokens:
  ```javascript
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('carebase_token');
        localStorage.removeItem('carebase_user');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
  ```

### 6.3 Route Protection (`frontend/src/components/ProtectedRoute.jsx`)
Guards private client-side routes:
1. If `loading === true`, displays a loading spinner to prevent premature redirects while reading `localStorage`.
2. If `user === null`, redirects to `/login` using `<Navigate to="/login" replace />`.
3. If `adminOnly === true` and `user.role !== 'admin'`, redirects user to `/dashboard`.
4. If valid, renders `children`.

---

## 7. What Happens in Failure Scenarios

| Scenario | Backend Behavior | Frontend Behavior |
| :--- | :--- | :--- |
| **Unauthenticated Request** | `protect` returns `401 Unauthorized` with `{ message: "Not authorized..." }` | Axios response interceptor removes token from `localStorage` and redirects browser to `/login`. |
| **Tampered / Expired Token**| `jwt.verify` throws error; caught and returns `401 Not authorized, invalid token` | Axios response interceptor purges storage and forces re-login at `/login`. |
| **Unauthorized Action (e.g. Doctor deletes Patient)** | `authorize` returns `403 Forbidden` with `{ message: "Role 'doctor' is not authorized..." }` | Axios throws error; page component catches error and renders `ErrorAlert` component with server message. |
| **Unauthenticated Browser Navigation** | N/A (Client-side routing) | `ProtectedRoute` evaluates `!user` and immediately redirects to `/login`. |
| **Non-Admin Visits `/doctors`**| N/A (Client-side routing) | `ProtectedRoute` evaluates `adminOnly && user.role !== 'admin'` and redirects to `/dashboard`. |

