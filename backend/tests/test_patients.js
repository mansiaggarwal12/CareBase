import 'dotenv/config';

const BASE_URL = 'http://localhost:5000/api';

async function runPatientTests() {
  console.log('=== STARTING PATIENT MANAGEMENT TEST SUITE ===\n');
  const results = [];
  const testCleanup = {
    userIds: [],
    patientIds: [],
    appointmentIds: [],
    userEmails: [],
  };

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      results.push({ name: testName, status: 'PASS', details });
    } else {
      console.error(`  [FAIL] ${testName} - ${details}`);
      results.push({ name: testName, status: 'FAIL', details });
    }
  }

  try {
    // 1. Authenticate Seeded Users
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@carebase.com', password: 'Admin@123' }),
    });
    const adminToken = (await adminLoginRes.json()).data.token;

    const doctorLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sarah.johnson@carebase.com', password: 'Doctor@123' }),
    });
    const doctorToken = (await doctorLoginRes.json()).data.token;

    const doctor2LoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'michael.chen@carebase.com', password: 'Doctor@123' }),
    });
    const doctor2Token = (await doctor2LoginRes.json()).data.token;

    const patient1LoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john.doe@carebase.com', password: 'Patient@123' }),
    });
    const patient1Token = (await patient1LoginRes.json()).data.token;

    const patient2LoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jane.smith@carebase.com', password: 'Patient@123' }),
    });
    const patient2Token = (await patient2LoginRes.json()).data.token;

    // Get patient profiles
    const p1ProfileRes = await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    const p1ProfileData = await p1ProfileRes.json();
    const patient1Id = p1ProfileData.data._id;

    const p2ProfileRes = await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${patient2Token}` },
    });
    const p2ProfileData = await p2ProfileRes.json();
    const patient2Id = p2ProfileData.data._id;

    console.log(`Patient 1 (John Doe) ID: ${patient1Id}`);
    console.log(`Patient 2 (Jane Smith) ID: ${patient2Id}`);

    // TEST 1: Patient can fetch their own profile via GET /api/patients/me
    assert(p1ProfileRes.status === 200 && p1ProfileData.data.userId.email === 'john.doe@carebase.com',
      'GET /api/patients/me returns logged-in patient profile');

    // TEST 2: Patient cannot access admin-only GET /api/patients list
    const patientListAccessRes = await fetch(`${BASE_URL}/patients`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    assert(patientListAccessRes.status === 403, 'Patient cannot list all patients (403 Forbidden)');

    // TEST 3: Doctor cannot access admin-only GET /api/patients list
    const doctorListAccessRes = await fetch(`${BASE_URL}/patients`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(doctorListAccessRes.status === 403, 'Doctor cannot list all patients (403 Forbidden)');

    // TEST 4: Admin can access GET /api/patients list with pagination
    const adminListPatientsRes = await fetch(`${BASE_URL}/patients?limit=5`);
    const adminListPatientsAuth = await fetch(`${BASE_URL}/patients?limit=5`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const adminListData = await adminListPatientsAuth.json();
    assert(adminListPatientsAuth.status === 200 && Array.isArray(adminListData.data) && adminListData.pagination,
      'Admin can list all patients with pagination (200 OK)');

    // TEST 5: Patient query invalid pagination/sorting parameters
    const badPatientQueryRes = await fetch(`${BASE_URL}/patients?page=-1&limit=500&sort=badField`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const badPatientQueryData = await badPatientQueryRes.json();
    console.log(`Bad Patient Query Status: ${badPatientQueryRes.status}, Message: ${badPatientQueryData.message}`);
    assert(badPatientQueryRes.status === 400,
      'GET /api/patients rejects invalid query parameters with 400',
      `Got status ${badPatientQueryRes.status}`);

    // TEST 6: Patient cannot view another patient's profile by ID
    const p1AccessP2Res = await fetch(`${BASE_URL}/patients/${patient2Id}`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    assert(p1AccessP2Res.status === 403, 'Patient cannot view another patient profile (403 Forbidden)');

    // TEST 7: Patient cannot update another patient's profile by ID
    const p1UpdateP2Res = await fetch(`${BASE_URL}/patients/${patient2Id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({ address: 'Hacked address' }),
    });
    assert(p1UpdateP2Res.status === 403, 'Patient cannot update another patient profile (403 Forbidden)');

    // TEST 8: Patient can update their own profile via PUT /api/patients/me
    const p1UpdateMeRes = await fetch(`${BASE_URL}/patients/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({ address: '456 Verified St, Apt 2B', bloodGroup: 'A+' }),
    });
    assert(p1UpdateMeRes.status === 200, 'Patient can update their own profile (200 OK)');

    // TEST 9: Patient profile validation - future date of birth
    const futureDobRes = await fetch(`${BASE_URL}/patients/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({ dateOfBirth: '2099-01-01' }),
    });
    console.log(`Future DOB Status: ${futureDobRes.status}, Message: ${(await futureDobRes.json()).message}`);
    assert(futureDobRes.status === 400, 'Updating patient with future dateOfBirth returns 400 Bad Request');

    // TEST 10: Patient profile validation - invalid blood group
    const badBloodRes = await fetch(`${BASE_URL}/patients/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({ bloodGroup: 'X_POSITIVE' }),
    });
    console.log(`Bad Blood Group Status: ${badBloodRes.status}, Message: ${(await badBloodRes.json()).message}`);
    assert(badBloodRes.status === 400, 'Updating patient with invalid bloodGroup returns 400 Bad Request');

    // TEST 11: Doctor access to assigned patient
    // Dr. Sarah has an appointment with John Doe (patient1) in seeded data
    const docAccessAssignedRes = await fetch(`${BASE_URL}/patients/${patient1Id}`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(docAccessAssignedRes.status === 200, 'Doctor can view patient profile if assigned (200 OK)');

    // TEST 12: Doctor access to UNRELATED patient
    // Create an unassigned patient or check a doctor who has no appointment with Jane Smith
    // Check doctor2 (Dr. Michael Chen) with a patient they have no appointments with
    // Let's create a temporary unassigned patient
    const unrelatedPatientEmail = `test_qa_unrelated_${Date.now()}@carebase.com`;
    testCleanup.userEmails.push(unrelatedPatientEmail);
    const unassignedPatientRegister = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Unrelated Patient',
        email: unrelatedPatientEmail,
        password: 'PatientSecure@123',
        phone: '+12025550123',
        role: 'patient',
      }),
    });
    const unassignedPatientData = await unassignedPatientRegister.json();
    testCleanup.userIds.push(unassignedPatientData.data._id);
    const unassignedToken = unassignedPatientData.data.token;

    const unassignedProfileRes = await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${unassignedToken}` },
    });
    const unassignedPatientId = (await unassignedProfileRes.json()).data._id;
    testCleanup.patientIds.push(unassignedPatientId);

    // Dr. Sarah tries to view unrelated patient
    const docAccessUnrelatedRes = await fetch(`${BASE_URL}/patients/${unassignedPatientId}`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(docAccessUnrelatedRes.status === 403,
      'Doctor CANNOT view profile of unrelated patient with no appointments (403 Forbidden)',
      `Status: ${docAccessUnrelatedRes.status}`);

    // TEST 13: Doctor CANNOT view medical history of unrelated patient
    const docHistoryUnrelatedRes = await fetch(`${BASE_URL}/patients/${unassignedPatientId}/history`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(docHistoryUnrelatedRes.status === 403,
      'Doctor CANNOT view medical history of unrelated patient (403 Forbidden)',
      `Status: ${docHistoryUnrelatedRes.status}`);

    // TEST 14: Doctor CAN view medical history of assigned patient
    const docHistoryAssignedRes = await fetch(`${BASE_URL}/patients/${patient1Id}/history`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(docHistoryAssignedRes.status === 200, 'Doctor can view medical history of assigned patient (200 OK)');

    // TEST 15: Patient can view their own medical history
    const patientSelfHistoryRes = await fetch(`${BASE_URL}/patients/${patient1Id}/history`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    assert(patientSelfHistoryRes.status === 200, 'Patient can view their own medical history (200 OK)');

    // TEST 16: Patient cannot view another patient's medical history
    const patientOtherHistoryRes = await fetch(`${BASE_URL}/patients/${patient2Id}/history`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    assert(patientOtherHistoryRes.status === 403, 'Patient cannot view another patient medical history (403 Forbidden)');

    // TEST 17: Admin can view any patient profile and history
    const adminViewPatientRes = await fetch(`${BASE_URL}/patients/${patient1Id}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const adminViewHistoryRes = await fetch(`${BASE_URL}/patients/${patient1Id}/history`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(adminViewPatientRes.status === 200 && adminViewHistoryRes.status === 200,
      'Admin can view any patient profile and medical history (200 OK)');

    // TEST 18: Invalid ObjectId for patient returns 400
    const invalidPatientIdRes = await fetch(`${BASE_URL}/patients/invalid-patient-id`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(invalidPatientIdRes.status === 400, 'Invalid patient ObjectId returns 400 Bad Request');

    // TEST 19: Non-existent ObjectId for patient returns 404
    const nonExistentPatientIdRes = await fetch(`${BASE_URL}/patients/654321098765432109876543`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(nonExistentPatientIdRes.status === 404, 'Non-existent patient ObjectId returns 404');

  } catch (err) {
    console.error('Fatal error during test run:', err);
  } finally {
    console.log('\nCleaning up patient test records...');
    try {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
      }
      const User = (await import('../models/User.js')).default;
      const Patient = (await import('../models/Patient.js')).default;

      if (testCleanup.userIds.length > 0) {
        await User.deleteMany({ _id: { $in: testCleanup.userIds } });
      }
      if (testCleanup.patientIds.length > 0) {
        await Patient.deleteMany({ _id: { $in: testCleanup.patientIds } });
      }
      await User.deleteMany({ email: { $in: testCleanup.userEmails } });
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr);
    }
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`\n=== PATIENT MANAGEMENT TEST RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runPatientTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
