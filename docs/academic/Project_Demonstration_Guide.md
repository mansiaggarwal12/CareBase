# CareBase — Project Demonstration & Viva Presentation Guide

**Course:** Back End Engineering-II (CS302 / BE-II)  
**Project:** CareBase – Patient Record and Healthcare Management System  
**Purpose:** Comprehensive guide for student project demonstrations, live lab evaluations, and faculty viva presentations.

---

## 1. Demonstration Sequence & Time Budget

| Phase | Description | Suggested Duration | Primary Roles Tested |
|---|---|:---:|---|
| **Phase 0** | System Architecture & Environment Health Check | 2 mins | Terminal / Server startup |
| **Phase 1** | Patient Self-Registration & Portal Verification | 3 mins | `patient` persona |
| **Phase 2** | Doctor Clinical Workflow & Medical File Upload | 5 mins | `doctor` persona |
| **Phase 3** | Administrator Governance & Doctor Directory CRUD | 3 mins | `admin` persona |
| **Phase 4** | Security Boundary & Data Isolation Verification | 3 mins | Negative / RBAC testing |
| **Phase 5** | Core Node.js Low-Level APIs & Redis Caching Demo | 3 mins | `nodeDemo.js` & Caching |
| **Total** | Full Academic Demonstration | **19 mins** | All Three Roles |

---

## 2. Pre-Demonstration Checklist & Synthetic Accounts

Ensure the following processes are active before commencing the demonstration:

```bash
# Terminal 1: Backend Server (Port 5000)
cd backend
npm run dev

# Terminal 2: Frontend Client (Port 3000)
cd frontend
npm run dev
```

### Synthetic Demo Credentials

| Role | Synthetic Email | Synthetic Password | Pre-Configured Responsibilities |
|---|---|---|---|
| **Administrator** | `admin@hospital.com` | `admin123` | Doctor management, patient deletion, KPI monitoring |
| **Doctor** | `doctor@hospital.com` | `doctor123` | Patient browsing, consultations, report uploads |
| **Patient** | `patient@hospital.com` | `patient123` | Self-service viewing of own medical summary |

*(If accounts do not exist in the database, register them live using `/register` during the presentation).*

---

## 3. Step-by-Step Live Demonstration Walkthrough

### Phase 1: Patient Self-Registration & Personal Portal (3 Minutes)
1. **Open Browser:** Navigate to `http://localhost:3000/register`.
2. **Demonstrate Role Selection:** Show that the role dropdown contains `Doctor`, `Admin`, and `Patient (Self Registration)`.
3. **Submit Registration Form:**
   - Full Name: `Aarav Sharma`
   - Email: `aarav.sharma@carebase.test`
   - Role: `Patient (Self Registration)`
   - Password: `Password@123`
   - Confirm Password: `Password@123`
4. **Observe Redirection:** Note that the application automatically routes the patient to `/patient-dashboard` (instead of the staff `/dashboard`).
5. **Explain Patient Portal UI:**
   - Welcome banner: `Welcome, Aarav Sharma! Here is your personal health summary.`
   - Profile status: Points out the unlinked notification: *"Your patient profile has not been linked yet. Please contact a doctor or administrator to link your account."*
   - Appointments table: Empty state cleanly handled without errors.

---

### Phase 2: Doctor Clinical Workflow & Multipart File Ingestion (5 Minutes)
1. **Log Out & Re-Login as Doctor:**
   - Click **Logout** on the sidebar -> Navigate to `/login`.
   - Log in using `doctor@hospital.com` / `doctor123`.
   - Note immediate redirection to the staff `/dashboard`.
2. **Search and Filter Patient Roster:**
   - Click **All Patients** on the sidebar.
   - In the search bar, type `Raj` -> Show instantaneous regex filtering.
   - Toggle **Admitted Patients Only** checkbox -> Show live query filtering.
3. **Enroll New Patient & Link to Registered User Account:**
   - Click **+ Add Patient**.
   - Input: Name: `Aarav Sharma`, Age: `28`, Gender: `Male`, Contact: `9876543210`, Blood Group: `O+`.
   - Submit form -> New patient document is created.
4. **Schedule Clinical Consultation:**
   - Navigate to **Appointments** -> Click **Book Appointment**.
   - Select Patient: `Aarav Sharma`, Doctor: `Dr. Sarah Jenkins`, Date: Tomorrow's date.
   - Submit -> Appointment is saved with status `pending`.
   - Click **Confirm** button -> Status transitions to `confirmed`.
5. **Author Medical Record & Upload Diagnostic Report:**
   - Navigate to **Medical Records** -> Click **+ Add Record**.
   - Select `Aarav Sharma`, diagnosis: `Mild Bronchitis`, prescription: `Azithromycin 500mg OD`.
   - Attach a sample PDF document (e.g., chest X-ray or lab test).
   - Click **Save Record** -> **Point out the XMLHttpRequest progress bar advancing from 0% to 100%**.
   - Show newly created record in table with clickable download link `📄 Download`.

---

### Phase 3: Administrator Governance & Doctor Management (3 Minutes)
1. **Log Out & Re-Login as Administrator:**
   - Log in with `admin@hospital.com` / `admin123`.
2. **Observe Exclusive Admin Navigation:**
   - Highlight the **Admin** section in the sidebar containing **Doctors**.
   - Explain to the examiner that this section is completely hidden from Doctor and Patient users via conditional React rendering.
3. **Demonstrate Doctor Directory Management:**
   - Navigate to `/doctors`.
   - Show table of medical specialists with their experience virtual labels.
   - Click **+ Add Doctor** -> Fill in: Dr. Vikash Rao, Cardiology, 9812345678, `vikash.rao@hospital.com`.
   - Submit -> Show new doctor immediately visible in appointment booking dropdowns.
4. **Demonstrate Exclusive Patient Deletion:**
   - Navigate to `/patients`.
   - Point out the red **Delete** button active on every patient row (which is blocked for doctors).
   - Delete an obsolete test record -> Confirm patient removal and observe instant cache invalidation on the dashboard.

---

### Phase 4: Security & Cross-Patient Data Isolation (3 Minutes)
Demonstrate to the examiner that security is enforced at the server controller level, not just visually in the frontend:

1. **Re-Login as Patient:** Log in using `aarav.sharma@carebase.test`.
2. **Inspect Scoped Results:**
   - In the patient dashboard, observe that only Aarav Sharma's records and appointments appear.
3. **Live Negative Test (URL Tampering):**
   - In the browser URL bar, attempt to navigate to a staff page: `http://localhost:3000/patients`.
   - Note that the patient is redirected or restricted.
   - Open browser developer tools (F12) > Console.
   - Execute a direct fetch to inspect another patient's document:
     ```javascript
     fetch('/api/patients/6724a2c0c9e77b1e4c9f1001', {
       headers: { 'Authorization': 'Bearer ' + localStorage.getItem('carebase_token') }
     }).then(res => res.json()).then(console.log);
     ```
   - **Show Output to Examiner:** The server returns `{ message: "Access denied" }` with HTTP status `403 Forbidden`.
4. **Explain Security Architecture:** Emphasize that even if a malicious user inspects network traffic or manipulates client-side JavaScript, the backend strictly verifies `patient.user === req.user._id` before returning sensitive health data.

---

### Phase 5: Low-Level Node.js Core APIs & Redis Caching Demo (3 Minutes)
1. **Demonstrate Standalone Node.js Core Capabilities (Chapter 2 Syllabus):**
   - In the terminal, execute:
     ```bash
     node backend/utils/nodeDemo.js
     ```
   - **Explain Output to Examiner:**
     - `EventEmitter`: Custom `HospitalEventEmitter` emits and captures `patientAdmitted` and `appointmentBooked` events.
     - `Buffers`: Raw binary allocation via `Buffer.from()` and UTF-8 string decoding.
     - `Streams`: Custom `Readable` data stream pushing chunked patient records until `null` EOF.
     - `Path & File System`: Resolving directory paths and executing synchronous file read/write operations.
2. **Demonstrate Redis Caching & Cache-Aside Invalidation:**
   - Navigate to `/dashboard` as Doctor or Admin.
   - If Redis is running, point out the blue badge: `⚡ Data served from Redis cache`.
   - Show that refreshing the page incurs zero database query latency due to 60-second in-memory key-value caching.
   - Explain that creating or deleting a patient instantly calls `deleteCache('dashboard_stats')`, ensuring clinical data freshness.

