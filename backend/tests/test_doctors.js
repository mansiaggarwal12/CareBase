import 'dotenv/config';

const BASE_URL = 'http://localhost:5000/api';

async function runDoctorTests() {
  console.log('=== STARTING DOCTOR MANAGEMENT TEST SUITE ===\n');
  const results = [];
  const testCleanup = {
    userIds: [],
    doctorIds: [],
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
    // 1. Authenticate Seeded Users to get Tokens
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@carebase.com', password: 'Admin@123' }),
    });
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData.data.token;

    const doctorLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sarah.johnson@carebase.com', password: 'Doctor@123' }),
    });
    const doctorLoginData = await doctorLoginRes.json();
    const doctorToken = doctorLoginData.data.token;
    const doctorUserId = doctorLoginData.data._id;

    const patientLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john.doe@carebase.com', password: 'Patient@123' }),
    });
    const patientLoginData = await patientLoginRes.json();
    const patientToken = patientLoginData.data.token;

    // Get doctor profile ID for Dr. Sarah Johnson
    const doctorsListRes = await fetch(`${BASE_URL}/doctors?limit=10`);
    const doctorsListData = await doctorsListRes.json();
    const sarahProfile = doctorsListData.data.find(d => d.userId?.email === 'sarah.johnson@carebase.com');
    const sarahDoctorId = sarahProfile ? sarahProfile._id : null;

    console.log(`Seeded Dr. Sarah Doctor ID: ${sarahDoctorId}`);

    // TEST 1: Public doctor listing returns 200 with pagination
    assert(doctorsListRes.status === 200 && Array.isArray(doctorsListData.data) && doctorsListData.pagination,
      'GET /api/doctors returns 200 with data array and pagination metadata');

    // TEST 2: Doctor listing pagination and search by specialization
    const searchRes = await fetch(`${BASE_URL}/doctors?search=Cardiology`);
    const searchData = await searchRes.json();
    assert(searchRes.status === 200 && searchData.data.every(d => d.specialization?.toLowerCase().includes('cardio') || d.userId?.name?.toLowerCase().includes('cardio')),
      'GET /api/doctors?search=Cardiology filters properly');

    // TEST 3: Doctor listing query validation for invalid pagination/sorting
    const invalidQueryRes = await fetch(`${BASE_URL}/doctors?page=-1&limit=500&sort=nonExistentField&order=invalidOrder`);
    const invalidQueryData = await invalidQueryRes.json();
    console.log(`Invalid Query Status: ${invalidQueryRes.status}, Message: ${invalidQueryData.message}`);
    // If the endpoint does not reject invalid query params, mark what happened
    assert(invalidQueryRes.status === 400,
      'GET /api/doctors with invalid query parameters rejects with 400 Bad Request',
      `Got status ${invalidQueryRes.status}`);

    // TEST 4: Get doctor by valid ID
    const getDocRes = await fetch(`${BASE_URL}/doctors/${sarahDoctorId}`);
    const getDocData = await getDocRes.json();
    assert(getDocRes.status === 200 && getDocData.data?._id === sarahDoctorId && getDocData.data?.userId?.email === 'sarah.johnson@carebase.com',
      'GET /api/doctors/:id returns doctor with populated user profile');

    // TEST 5: Get doctor by non-existent ID
    const nonExistentRes = await fetch(`${BASE_URL}/doctors/654321098765432109876543`);
    assert(nonExistentRes.status === 404, 'GET /api/doctors/:id with non-existent ID returns 404');

    // TEST 6: Get doctor by invalid ObjectId format
    const invalidIdRes = await fetch(`${BASE_URL}/doctors/not-a-valid-id`);
    assert(invalidIdRes.status === 400, 'GET /api/doctors/:id with invalid ObjectId format returns 400');

    // TEST 7: Patient cannot create doctor
    const patientCreateRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patientToken}` },
      body: JSON.stringify({ name: 'Fake Doc', email: 'fake.doc@carebase.com', specialization: 'Cardiology', qualification: 'MD' }),
    });
    assert(patientCreateRes.status === 403, 'Patient cannot create doctor (403 Forbidden)');

    // TEST 8: Doctor cannot create doctor
    const doctorCreateRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
      body: JSON.stringify({ name: 'Fake Doc', email: 'fake.doc@carebase.com', specialization: 'Cardiology', qualification: 'MD' }),
    });
    assert(doctorCreateRes.status === 403, 'Doctor cannot create doctor (403 Forbidden)');

    // TEST 9: Admin can create doctor with valid data
    const testDocEmail = `test_qa_doc_${Date.now()}@carebase.com`;
    testCleanup.userEmails.push(testDocEmail);
    const adminCreateRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Dr. Test QA Doctor',
        email: testDocEmail,
        password: 'DoctorSecure@123',
        phone: '+12025550123',
        specialization: 'Dermatology',
        qualification: 'MBBS MD',
        experience: 6,
        consultationFee: 400,
        biography: 'Experienced dermatologist for testing.',
        availability: [
          { day: 'Monday', startTime: '10:00', endTime: '16:00' },
          { day: 'Wednesday', startTime: '10:00', endTime: '16:00' },
        ],
      }),
    });
    const adminCreateData = await adminCreateRes.json();
    let createdDoctorId = null;
    let createdUserId = null;
    if (adminCreateRes.status === 201) {
      createdDoctorId = adminCreateData.data.doctor._id;
      createdUserId = adminCreateData.data.user._id;
      testCleanup.doctorIds.push(createdDoctorId);
      testCleanup.userIds.push(createdUserId);
    }
    assert(adminCreateRes.status === 201 && createdDoctorId,
      'Admin can create doctor with valid data (201 Created)',
      `Status: ${adminCreateRes.status}`);

    // TEST 10: Reject duplicate doctor email
    const duplicateEmailRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Dr. Duplicate',
        email: testDocEmail,
        password: 'DoctorSecure@123',
        specialization: 'Dermatology',
        qualification: 'MD',
      }),
    });
    assert(duplicateEmailRes.status === 400, 'Duplicate doctor email rejected with 400 Bad Request');

    // TEST 11: Doctor creation validation - negative experience and negative fee
    const invalidFeeEmail = `test_qa_badfee_${Date.now()}@carebase.com`;
    testCleanup.userEmails.push(invalidFeeEmail);
    const invalidFeeRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Dr. Invalid Fee',
        email: invalidFeeEmail,
        password: 'DoctorSecure@123',
        specialization: 'Dermatology',
        qualification: 'MD',
        experience: -5,
        consultationFee: -200,
      }),
    });
    const invalidFeeData = await invalidFeeRes.json();
    console.log(`Invalid Fee Status: ${invalidFeeRes.status}, Message: ${invalidFeeData.message}`);
    assert(invalidFeeRes.status === 400, 'Doctor creation with negative experience or fee rejected with 400');

    // TEST 12: Doctor creation validation - invalid availability times (endTime < startTime)
    const invalidAvailEmail = `test_qa_badavail_${Date.now()}@carebase.com`;
    testCleanup.userEmails.push(invalidAvailEmail);
    const invalidAvailRes = await fetch(`${BASE_URL}/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Dr. Invalid Avail',
        email: invalidAvailEmail,
        password: 'DoctorSecure@123',
        specialization: 'Dermatology',
        qualification: 'MD',
        availability: [{ day: 'Monday', startTime: '16:00', endTime: '10:00' }],
      }),
    });
    const invalidAvailData = await invalidAvailRes.json();
    console.log(`Invalid Avail Status: ${invalidAvailRes.status}, Message: ${invalidAvailData.message}`);
    assert(invalidAvailRes.status === 400, 'Doctor creation with endTime < startTime rejected with 400');

    // TEST 13: Doctor ownership restriction on update
    // Logged in as Dr. Sarah, trying to update the newly created doctor profile
    const doctorUnauthorizedUpdateRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
      body: JSON.stringify({ specialization: 'Hacked Specialization' }),
    });
    assert(doctorUnauthorizedUpdateRes.status === 403, 'Doctor cannot update another doctor profile (403 Forbidden)');

    // TEST 14: Doctor can update their own profile
    const doctorSelfUpdateRes = await fetch(`${BASE_URL}/doctors/${sarahDoctorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
      body: JSON.stringify({ consultationFee: 550, experience: 11 }),
    });
    assert(doctorSelfUpdateRes.status === 200, 'Doctor can update their own profile (200 OK)');
    // Restore original values
    await fetch(`${BASE_URL}/doctors/${sarahDoctorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
      body: JSON.stringify({ consultationFee: 500, experience: 10 }),
    });

    // TEST 15: Doctor update with negative values rejected
    const doctorBadUpdateRes = await fetch(`${BASE_URL}/doctors/${sarahDoctorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
      body: JSON.stringify({ consultationFee: -50 }),
    });
    console.log(`Doctor Bad Update Status: ${doctorBadUpdateRes.status}, Message: ${(await doctorBadUpdateRes.json()).message}`);
    assert(doctorBadUpdateRes.status === 400, 'Doctor update with negative fee rejected with 400');

    // TEST 16: Admin can update any doctor profile
    const adminUpdateDocRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ consultationFee: 450, experience: 7 }),
    });
    assert(adminUpdateDocRes.status === 200, 'Admin can update doctor profile (200 OK)');

    // TEST 17: Doctor patients endpoint
    const docPatientsRes = await fetch(`${BASE_URL}/doctors/my-patients`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    const docPatientsData = await docPatientsRes.json();
    assert(docPatientsRes.status === 200 && Array.isArray(docPatientsData.data),
      'GET /api/doctors/my-patients returns 200 and patients array');

    // TEST 18: Doctor stats endpoint
    const docStatsRes = await fetch(`${BASE_URL}/doctors/me/stats`, {
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    const docStatsData = await docStatsRes.json();
    assert(docStatsRes.status === 200 && docStatsData.data?.totalAppointments !== undefined,
      'GET /api/doctors/me/stats returns 200 and doctor appointment metrics');

    // TEST 19: Doctor deletion permissions - Patient cannot delete doctor
    const patientDeleteRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${patientToken}` },
    });
    assert(patientDeleteRes.status === 403, 'Patient cannot delete doctor (403 Forbidden)');

    // TEST 20: Doctor deletion permissions - Doctor cannot delete doctor
    const doctorDeleteRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${doctorToken}` },
    });
    assert(doctorDeleteRes.status === 403, 'Doctor cannot delete doctor (403 Forbidden)');

    // TEST 21: Admin can delete test doctor
    const adminDeleteRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(adminDeleteRes.status === 200, 'Admin can delete doctor (200 OK)');

    // TEST 22: Deactivated doctor user account verified
    const getUserRes = await fetch(`${BASE_URL}/users/${createdUserId}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const getUserData = await getUserRes.json();
    assert(getUserRes.status === 200 && getUserData.data.isActive === false,
      'User associated with deleted doctor is marked isActive=false');

    // TEST 23: Deleted doctor is no longer in GET /api/doctors/:id
    const verifyDeletedDocRes = await fetch(`${BASE_URL}/doctors/${createdDoctorId}`);
    assert(verifyDeletedDocRes.status === 404, 'Deleted doctor returns 404 on GET /api/doctors/:id');

  } catch (err) {
    console.error('Fatal error during test run:', err);
  } finally {
    // Clean up created test users from database to maintain pristine state
    console.log('\nCleaning up test records...');
    try {
      const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@carebase.com', password: 'Admin@123' }),
      });
      const adminData = await adminLoginRes.json();
      const adminToken = adminData.data.token;

      // Import mongoose models directly for clean removal of test records
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
      }
      const User = (await import('../models/User.js')).default;
      const Doctor = (await import('../models/Doctor.js')).default;

      if (testCleanup.userIds.length > 0) {
        await User.deleteMany({ _id: { $in: testCleanup.userIds } });
        console.log(`Cleaned up ${testCleanup.userIds.length} test user records.`);
      }
      if (testCleanup.doctorIds.length > 0) {
        await Doctor.deleteMany({ _id: { $in: testCleanup.doctorIds } });
        console.log(`Cleaned up ${testCleanup.doctorIds.length} test doctor records.`);
      }
      await User.deleteMany({ email: { $in: testCleanup.userEmails } });
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr);
    }
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`\n=== DOCTOR MANAGEMENT TEST RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runDoctorTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
