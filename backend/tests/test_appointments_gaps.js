import 'dotenv/config';

const BASE_URL = 'http://localhost:5000/api';

async function runAppointmentGapTests() {
  console.log('=== STARTING APPOINTMENT MANAGEMENT GAPS TEST SUITE ===\n');
  const results = [];
  const testCleanup = {
    appointmentIds: [],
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
    const adminToken = (await (await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@carebase.com', password: 'Admin@123' }),
    })).json()).data.token;

    const doc1Token = (await (await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sarah.johnson@carebase.com', password: 'Doctor@123' }),
    })).json()).data.token;

    const patient1Token = (await (await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john.doe@carebase.com', password: 'Patient@123' }),
    })).json()).data.token;

    const patient2Token = (await (await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jane.smith@carebase.com', password: 'Patient@123' }),
    })).json()).data.token;

    // Get Dr. Sarah's Doctor ID
    const docsRes = await (await fetch(`${BASE_URL}/doctors?limit=5`)).json();
    const sarahDoc = docsRes.data.find(d => d.userId?.email === 'sarah.johnson@carebase.com');
    const sarahDoctorId = sarahDoc._id;

    // TEST 1: Doctor cannot create appointment (Patient only)
    const docCreateApptRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2026-11-20',
        appointmentTime: '11:00',
        reason: 'Doctor self booking test',
      }),
    });
    assert(docCreateApptRes.status === 403, 'Doctor cannot create appointment (403 Forbidden)');

    // TEST 2: Admin cannot create appointment (Patient only)
    const adminCreateApptRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2026-11-20',
        appointmentTime: '11:00',
        reason: 'Admin booking test',
      }),
    });
    assert(adminCreateApptRes.status === 403, 'Admin cannot create appointment (403 Forbidden)');

    // TEST 3: Past appointment date rejection
    const pastApptRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2020-01-01',
        appointmentTime: '10:00',
        reason: 'Past date booking test',
      }),
    });
    const pastApptData = await pastApptRes.json();
    console.log(`Past Appt Status: ${pastApptRes.status}, Message: ${pastApptData.message}`);
    if (pastApptRes.status === 201) {
      testCleanup.appointmentIds.push(pastApptData.data._id);
    }
    assert(pastApptRes.status === 400,
      'Appointment with past date rejected with 400 Bad Request',
      `Got status ${pastApptRes.status}`);

    // TEST 4: Doctor availability schedule conflicts
    // Dr. Sarah is available Mon-Fri 09:00 - 17:00.
    // Booking on Sunday (e.g. 2026-11-22 is Sunday) or at 23:00
    const outOfHoursApptRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2026-11-22', // Sunday
        appointmentTime: '23:30',
        reason: 'Midnight Sunday checkup',
      }),
    });
    const outOfHoursData = await outOfHoursApptRes.json();
    console.log(`Out of hours appt Status: ${outOfHoursApptRes.status}, Message: ${outOfHoursData.message}`);
    if (outOfHoursApptRes.status === 201) {
      testCleanup.appointmentIds.push(outOfHoursData.data._id);
    }
    assert(outOfHoursApptRes.status === 400,
      'Appointment outside doctor availability hours/days rejected with 400 Bad Request',
      `Got status ${outOfHoursApptRes.status}`);

    // TEST 5: Valid appointment booking by patient
    // 2026-11-23 is Monday, 14:30 is between 09:00 and 17:00
    const validApptRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2026-11-23',
        appointmentTime: '14:30',
        reason: 'Regular Monday cardiology follow-up',
      }),
    });
    const validApptData = await validApptRes.json();
    let testApptId = null;
    if (validApptRes.status === 201) {
      testApptId = validApptData.data._id;
      testCleanup.appointmentIds.push(testApptId);
    }
    assert(validApptRes.status === 201 && testApptId,
      'Patient can book valid appointment within doctor availability (201 Created)',
      `Status: ${validApptRes.status}`);

    // TEST 6: Duplicate appointment conflict detection (same doctor, date, time)
    const duplicateSlotRes = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient2Token}` },
      body: JSON.stringify({
        doctorId: sarahDoctorId,
        appointmentDate: '2026-11-23',
        appointmentTime: '14:30',
        reason: 'Conflicting slot request from another patient',
      }),
    });
    assert(duplicateSlotRes.status === 400,
      'Duplicate appointment slot for same doctor, date & time rejected with 400 Bad Request');

    // TEST 7: Patient updating appointment reason while pending
    if (testApptId) {
      const updateReasonRes = await fetch(`${BASE_URL}/appointments/${testApptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
        body: JSON.stringify({ reason: 'Updated reason: experiencing mild chest tightness' }),
      });
      assert(updateReasonRes.status === 200, 'Patient can update reason of pending appointment (200 OK)');

      // TEST 8: Another patient cannot update reason
      const otherPatientUpdateRes = await fetch(`${BASE_URL}/appointments/${testApptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient2Token}` },
        body: JSON.stringify({ reason: 'Hacked reason by patient 2' }),
      });
      assert(otherPatientUpdateRes.status === 403, 'Another patient cannot update appointment (403 Forbidden)');

      // TEST 9: Doctor approves appointment (pending -> approved)
      const approveRes = await fetch(`${BASE_URL}/appointments/${testApptId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
        body: JSON.stringify({ status: 'approved' }),
      });
      assert(approveRes.status === 200, 'Doctor can approve pending appointment (200 OK)');

      // TEST 10: Patient cannot update reason once approved
      const updateApprovedReasonRes = await fetch(`${BASE_URL}/appointments/${testApptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
        body: JSON.stringify({ reason: 'Should fail because approved' }),
      });
      assert(updateApprovedReasonRes.status === 400, 'Patient cannot update reason of approved appointment (400 Bad Request)');

      // TEST 11: Doctor completes appointment (approved -> completed)
      const completeRes = await fetch(`${BASE_URL}/appointments/${testApptId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
        body: JSON.stringify({ status: 'completed' }),
      });
      assert(completeRes.status === 200, 'Doctor can mark approved appointment as completed (200 OK)');

      // TEST 12: Terminal status violation: Doctor cannot reopen completed appointment
      const reopenRes = await fetch(`${BASE_URL}/appointments/${testApptId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
        body: JSON.stringify({ status: 'pending' }),
      });
      assert(reopenRes.status === 400, 'Doctor cannot reopen completed appointment (400 Bad Request)');

      // TEST 13: Terminal status violation: Doctor cannot cancel completed appointment
      const cancelCompletedRes = await fetch(`${BASE_URL}/appointments/${testApptId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      assert(cancelCompletedRes.status === 400, 'Doctor cannot cancel completed appointment (400 Bad Request)');
    }

    // TEST 14: Appointment listing invalid query parameters (negative page, huge limit)
    const badApptQueryRes = await fetch(`${BASE_URL}/appointments?page=-5&limit=1000&status=bogusStatus`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const badApptQueryData = await badApptQueryRes.json();
    console.log(`Bad Appt Query Status: ${badApptQueryRes.status}, Message: ${badApptQueryData.message}`);
    assert(badApptQueryRes.status === 400,
      'GET /api/appointments rejects invalid query parameters with 400',
      `Got status ${badApptQueryRes.status}`);

    // TEST 15: Non-existent appointment ID returns 404
    const nonExistentApptRes = await fetch(`${BASE_URL}/appointments/654321098765432109876545`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(nonExistentApptRes.status === 404, 'Non-existent appointment ID returns 404');

    // TEST 16: Invalid appointment ObjectId returns 400
    const invalidApptIdRes = await fetch(`${BASE_URL}/appointments/not-a-valid-id`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(invalidApptIdRes.status === 400, 'Invalid appointment ObjectId returns 400 Bad Request');

  } catch (err) {
    console.error('Fatal error during test run:', err);
  } finally {
    console.log('\nCleaning up appointment test records...');
    try {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
      }
      const Appointment = (await import('../models/Appointment.js')).default;
      if (testCleanup.appointmentIds.length > 0) {
        await Appointment.deleteMany({ _id: { $in: testCleanup.appointmentIds } });
        console.log(`Cleaned up ${testCleanup.appointmentIds.length} test appointments.`);
      }
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr);
    }
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`\n=== APPOINTMENT MANAGEMENT GAPS RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runAppointmentGapTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
