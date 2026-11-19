# 13. Testing and CI/CD Pipeline Audit

This document examines the automated testing infrastructure, continuous integration workflows, code coverage, and build pipelines implemented in **CareBase**.

---

## 1. Automated Testing Audit

### 1.1 Test Suite Inventory
An exhaustive search of the repository reveals:
- **Unit Tests**: **None exist**. Neither Jest, Mocha, Vitest, nor Supertest are installed in `backend/package.json` or `frontend/package.json`.
- **Integration Tests**: **None exist**. There are no API test scripts testing endpoints or database workflows.
- **Frontend Component Tests**: **None exist**. Neither React Testing Library, Cypress, nor Playwright are configured.
- **End-to-End Tests**: **None exist**.

### 1.2 Scripts Defined in Package Manifests

#### Backend (`backend/package.json`):
```json
"scripts": {
  "start": "node server.js",
  "dev": "node --watch server.js"
}
```
*Finding*: There is no `"test"` script defined.

#### Frontend (`frontend/package.json`):
```json
"scripts": {
  "dev": "vite",
  "build": "tsc && vite build",
  "preview": "vite preview"
}
```
*Finding*: There is no `"test"` script defined.

---

## 2. Continuous Integration Pipeline (`.github/workflows/ci.yml`)

The repository includes an active GitHub Actions workflow triggered on push or pull request to `main` or `master`.

### 2.1 Workflow Breakdown

```yaml
name: CareBase CI

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  backend:
    name: Backend Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      - run: npm install
        working-directory: backend
      - run: node --check server.js
        working-directory: backend

  frontend:
    name: Frontend Build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      - run: npm install
        working-directory: frontend
      - run: npm run build
        working-directory: frontend
        env:
          VITE_API_URL: http://localhost:5000/api

  docker:
    name: Docker Build Check
    runs-on: ubuntu-latest
    needs: [backend, frontend]
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t carebase-backend ./backend
      - run: docker build -t carebase-frontend ./frontend
```

### 2.2 Critical Analysis of CI Pipeline
1. **The "Backend Tests" Job Does Not Test Code**: The step labeled "Lint check (basic)" executes `node --check server.js`. This is merely a JavaScript syntax parsing check; it does not execute application code, connect to a database, or verify controller logic.
2. **The "Frontend Build" Verifies Compilability**: `npm run build` executes `tsc && vite build`. This successfully verifies that Vite can bundle the application and that `tsconfig.json` parses cleanly without fatal syntax errors.
3. **The "Docker Build Check" Verifies Containerization**: Tests whether both container images build successfully on Ubuntu.

---

## 3. Manual Testing Verification

Because automated test suites are absent, functionality must currently be verified manually across the following key workflows:
1. Registration and login with all three roles (`admin`, `doctor`, `patient`).
2. Verification that a non-admin cannot access `/doctors` or call `DELETE /api/patients/:id`.
3. Creating a patient and verifying text search and admission status filtering.
4. Scheduling an appointment and updating its status to `completed`.
5. Creating a medical record with an uploaded PDF and downloading the file.
6. Accessing `/patient-dashboard` and verifying personal appointments and records.

