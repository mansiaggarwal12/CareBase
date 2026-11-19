# 07. Database Architecture and Schema Reference

This document provides a complete reference for the MongoDB database architecture powering **CareBase**, including collection schemas, field types, validation rules, indexes, virtuals, and entity relationships.

---

## 1. Entity-Relationship Diagram

```
                 +------------------------+
                 |          User          |
                 +------------------------+
                 | _id (PK)               |
                 | name: String           |
                 | email: String (Unique) |
                 | password: Hash (Hidden)|
                 | role: Enum             |
                 +-----------+------------+
                             |
         +-------------------+-------------------+
         | 1 (sparse optional)                   | 1 (sparse optional)
         v                                       v
+------------------------+              +------------------------+
|        Patient         |              |         Doctor         |
+------------------------+              +------------------------+
| _id (PK)               |              | _id (PK)               |
| name: String           |              | name: String           |
| age: Number            |              | specialization: String |
| gender: Enum           |              | contact: String (Regex)|
| contact: String (Regex)|              | email: String (Unique) |
| address: String        |              | experience: Number     |
| bloodGroup: Enum       |              | isAvailable: Boolean   |
| medicalHistory: [Str]  |              | user: Ref -> User      |
| isAdmitted: Boolean    |              +-----------+------------+
| assignedDoctor: Ref----+--------------------------+
| user: Ref -> User      |                          |
+-----------+------------+                          |
            |                                       |
            | 1                                     | 1
            |                                       |
            |           +-----------------------+   |
            +---------->|      Appointment      |<--+
            |           +-----------------------+   |
            |           | _id (PK)              |   |
            |           | patient: Ref ->Patient|   |
            |           | doctor: Ref -> Doctor |   |
            |           | date: Date            |   |
            |           | reason: String        |   |
            |           | status: Enum          |   |
            |           | notes: String         |   |
            |           +-----------------------+   |
            |                                       |
            |           +-----------------------+   |
            +---------->|     MedicalRecord     |<--+
                        +-----------------------+
                        | _id (PK)              |
                        | patient: Ref ->Patient|
                        | doctor: Ref -> Doctor |
                        | diagnosis: String     |
                        | prescription: String  |
                        | notes: String         |
                        | reportFile: String    |
                        | reportFileName: String|
                        +-----------------------+
```

---

## 2. Exhaustive Schema Specifications

### 2.1 Collection: `users` (Model: `User`)
- **File**: `backend/models/User.js`
- **Purpose**: Stores system authentication identities and role assignments.

| Field Name | Type | Constraints & Validation | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated PK | Auto | Unique user identifier |
| `name` | String | `required`, `trim`, `minlength: 2` | None | User's full name |
| `email` | String | `required`, `unique`, `lowercase`, `trim`, regex: `/^\S+@\S+\.\S+$/` | None | Account login email address |
| `password` | String | `required`, `minlength: 6`, `select: false` | None | Hashed bcrypt password (hidden from query results) |
| `role` | String | `enum: ['admin', 'doctor', 'patient']` | `'doctor'` | System RBAC authorization role |
| `createdAt`| Date | Managed by Mongoose | Timestamp | Record creation datetime |
| `updatedAt`| Date | Managed by Mongoose | Timestamp | Record update datetime |

- **Virtuals**:
  - `displayLabel`: Returns `${this.name} (${this.role})`.
- **Mongoose Hooks**:
  - `pre('save')`: Hashes `password` using `bcrypt.hash(..., 10)` if modified.
- **Methods**:
  - `comparePassword(candidatePassword)`: Compares candidate plaintext password against stored hash.

---

### 2.2 Collection: `patients` (Model: `Patient`)
- **File**: `backend/models/Patient.js`
- **Purpose**: Stores demographic, clinical, and admission data for hospital patients.

| Field Name | Type | Constraints & Validation | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated PK | Auto | Unique patient record identifier |
| `name` | String | `required`, `trim`, `minlength: 2` | None | Patient's full name |
| `age` | Number | `required`, `min: 0`, `max: 150` | None | Patient age in years |
| `gender` | String | `required`, `enum: ['Male', 'Female', 'Other']` | None | Gender identification |
| `contact` | String | `required`, regex: `/^\d{10}$/` | None | 10-digit primary telephone number |
| `address` | String | `trim` | None | Residential street address |
| `bloodGroup`| String | `enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', '']` | `''` | ABO/Rh blood classification |
| `medicalHistory`| [String] | Array of Strings | `[]` | Chronic conditions or past ailments |
| `assignedDoctor`| ObjectId | `ref: 'Doctor'` | None | Attending doctor assigned to patient |
| `isAdmitted`| Boolean | Boolean flag | `false` | Inpatient (`true`) or outpatient (`false`) |
| `user` | ObjectId | `ref: 'User'` | `null` | Associated patient login user account |
| `createdAt`| Date | Managed by Mongoose | Timestamp | Record creation datetime |
| `updatedAt`| Date | Managed by Mongoose | Timestamp | Record update datetime |

- **Indexes**:
  - `{ name: 'text' }`: Text index supporting full-text search by patient name.
  - `{ isAdmitted: 1 }`: Fast single-field index for filtering inpatients vs outpatients.
  - `{ user: 1 }, { sparse: true }`: Sparse index for resolving patient records linked to user accounts.
- **Virtuals**:
  - `ageCategory`: Returns `'Minor'` (<18), `'Adult'` (<60), or `'Senior'` (60+).
- **Mongoose Hooks**:
  - `post('findOneAndDelete')`: Logs patient deletion to server console.

---

### 2.3 Collection: `doctors` (Model: `Doctor`)
- **File**: `backend/models/Doctor.js`
- **Purpose**: Stores clinical credentials, contact info, and availability of physicians.

| Field Name | Type | Constraints & Validation | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated PK | Auto | Unique doctor identifier |
| `name` | String | `required`, `trim` | None | Full legal physician name |
| `specialization`| String | `required`, `trim` | None | Medical discipline (e.g. Cardiology) |
| `contact` | String | `required`, regex: `/^\d{10}$/` | None | 10-digit physician telephone number |
| `email` | String | `required`, `unique`, `lowercase`, `trim`, regex: `/^\S+@\S+\.\S+$/` | None | Physician contact email |
| `experience`| Number | `min: 0` | `0` | Years of clinical medical experience |
| `isAvailable`| Boolean | Boolean flag | `true` | Current clinical availability for bookings |
| `user` | ObjectId | `ref: 'User'` | None | Optional linked User login account |
| `createdAt`| Date | Managed by Mongoose | Timestamp | Record creation datetime |
| `updatedAt`| Date | Managed by Mongoose | Timestamp | Record update datetime |

- **Indexes**:
  - `{ name: 1, specialization: 1 }`: Compound index for searching doctors by name and discipline.
- **Virtuals**:
  - `experienceLabel`: Returns formatted string (e.g., `'8 years of experience'`).

---

### 2.4 Collection: `appointments` (Model: `Appointment`)
- **File**: `backend/models/Appointment.js`
- **Purpose**: Tracks patient consultation bookings and clinical statuses.

| Field Name | Type | Constraints & Validation | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated PK | Auto | Unique appointment identifier |
| `patient` | ObjectId | `required`, `ref: 'Patient'` | None | Target patient for consultation |
| `doctor` | ObjectId | `required`, `ref: 'Doctor'` | None | Target attending physician |
| `date` | Date | `required` (ISO-8601) | None | Scheduled consultation date and time |
| `reason` | String | `trim` | `'General Checkup'`| Chief clinical complaint or consultation purpose |
| `status` | String | `enum: ['pending', 'confirmed', 'completed', 'cancelled']` | `'pending'` | Current appointment lifecycle state |
| `notes` | String | `trim` | None | Pre-consultation or administrative notes |
| `createdAt`| Date | Managed by Mongoose | Timestamp | Booking creation datetime |
| `updatedAt`| Date | Managed by Mongoose | Timestamp | Booking update datetime |

- **Indexes**:
  - `{ status: 1 }`: Single-field index for filtering by appointment status.

---

### 2.5 Collection: `medicalrecords` (Model: `MedicalRecord`)
- **File**: `backend/models/MedicalRecord.js`
- **Purpose**: Stores clinical encounter summaries, prescriptions, and lab attachments.

| Field Name | Type | Constraints & Validation | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated PK | Auto | Unique diagnostic encounter identifier |
| `patient` | ObjectId | `required`, `ref: 'Patient'` | None | Subject patient of diagnosis |
| `doctor` | ObjectId | `required`, `ref: 'Doctor'` | None | Diagnosing physician |
| `diagnosis` | String | `required`, `trim` | None | Medical diagnostic assessment |
| `prescription`| String | `trim` | None | Prescribed pharmaceutical medications |
| `notes` | String | `trim` | None | Physician observations and advice |
| `reportFile`| String | None | `null` | Sanitized filename saved in `uploads/` |
| `reportFileName`| String | None | `null` | Original filename uploaded by user |
| `createdAt`| Date | Managed by Mongoose | Timestamp | Encounter creation datetime |
| `updatedAt`| Date | Managed by Mongoose | Timestamp | Encounter update datetime |

---

## 3. Data Relationships and Population

CareBase models relationships via Mongoose references (`ref`), populated dynamically at query time using `.populate()`:

1. **Appointments**:
   - `Appointment.find().populate('patient', 'name age gender').populate('doctor', 'name specialization')`
2. **Medical Records**:
   - `MedicalRecord.find().populate('patient', 'name age').populate('doctor', 'name specialization')`
3. **Patients**:
   - `Patient.find().populate('assignedDoctor', 'name specialization')`

---

## 4. Identified Database Schema Gaps

1. **Unenforced Foreign Key Constraints**: Mongoose references do not prevent deleting a Doctor or Patient that has dependent Appointments or Medical Records. Deleting a Patient leaves orphaned records in `appointments` and `medicalrecords`.
2. **Unpopulated `Doctor.user`**: While the field `user` exists on `Doctor.js`, neither `POST /api/doctors` nor `POST /api/auth/register` ever sets this field.
3. **Unpopulated `Patient.user`**: During self-registration as a `patient`, a `User` document is created, but no `Patient` document is generated, leaving `Patient.user` null unless manually inserted out-of-band.

