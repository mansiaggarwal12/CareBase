import 'dotenv/config';

const BASE_URL = 'http://localhost:5000/api';

async function runPrescriptionTests() {
  console.log('=== STARTING PRESCRIPTION MANAGEMENT TEST SUITE ===\n');
  const results = [];
  const testCleanup = {
    userIds: [],
    patientIds: [],
    prescriptionIds: [],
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

    const doc1LoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sarah.johnson@carebase.com', password: 'Doctor@123' }),
    });
    const doc1Token = (await doc1LoginRes.json()).data.token;

    const doc2LoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'michael.chen@carebase.com', password: 'Doctor@123' }),
    });
    const doc2Token = (await doc2LoginRes.json()).data.token;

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

    // Get profiles
    const p1ProfileRes = await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    const patient1Id = (await p1ProfileRes.json()).data._id;

    // Create a temporary unassigned patient with whom Dr. Sarah has NO appointments
    const untreatedPatientEmail = `test_qa_untreated_${Date.now()}@carebase.com`;
    testCleanup.userEmails.push(untreatedPatientEmail);
    const unassignedRegister = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Untreated Patient',
        email: untreatedPatientEmail,
        password: 'PatientSecure@123',
        phone: '+12025550123',
        role: 'patient',
      }),
    });
    const unassignedData = await unassignedRegister.json();
    testCleanup.userIds.push(unassignedData.data._id);
    const unassignedToken = unassignedData.data.token;

    const unassignedProfileRes = await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${unassignedToken}` },
    });
    const unassignedPatientId = (await unassignedProfileRes.json()).data._id;
    testCleanup.patientIds.push(unassignedPatientId);

    // TEST 1: Patient cannot create prescription (doctor only)
    const patientCreateRxRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
      body: JSON.stringify({ patientId: patient1Id, diagnosis: 'Flu', medicines: [] }),
    });
    assert(patientCreateRxRes.status === 403, 'Patient cannot create prescription (403 Forbidden)');

    // TEST 2: Admin cannot create prescription (doctor only)
    const adminCreateRxRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ patientId: patient1Id, diagnosis: 'Flu', medicines: [] }),
    });
    assert(adminCreateRxRes.status === 403, 'Admin cannot create prescription (403 Forbidden)');

    // TEST 3: Doctor CAN create prescription for an assigned patient (Dr. Sarah treats John Doe)
    const validRxRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: patient1Id,
        diagnosis: 'Test Mild Hypertension',
        instructions: 'Take 1 tablet daily with food',
        notes: 'Follow up in 2 weeks',
        medicines: [
          { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '14 days' },
        ],
      }),
    });
    const validRxData = await validRxRes.json();
    let createdRxId = null;
    if (validRxRes.status === 201) {
      createdRxId = validRxData.data._id;
      testCleanup.prescriptionIds.push(createdRxId);
    }
    assert(validRxRes.status === 201 && createdRxId,
      'Doctor can create prescription for assigned patient (201 Created)',
      `Status: ${validRxRes.status}`);

    // TEST 4: Doctor CANNOT create prescription for an UNTREATED / UNASSIGNED patient
    const untreatedRxRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: unassignedPatientId,
        diagnosis: 'Unauthorized Prescription',
        instructions: 'Should fail',
        medicines: [{ name: 'Placebo', dosage: '10mg', frequency: 'Daily', duration: '7 days' }],
      }),
    });
    const untreatedRxData = await untreatedRxRes.json();
    console.log(`Untreated Patient Rx Status: ${untreatedRxRes.status}, Message: ${untreatedRxData.message}`);
    if (untreatedRxRes.status === 201) {
      testCleanup.prescriptionIds.push(untreatedRxData.data._id);
    }
    assert(untreatedRxRes.status === 403,
      'Doctor CANNOT create prescription for a patient they are not authorized to treat (403 Forbidden)',
      `Got status ${untreatedRxRes.status}`);

    // TEST 5: Missing diagnosis rejected
    const noDiagnosisRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: patient1Id,
        instructions: 'No diagnosis test',
        medicines: [{ name: 'Aspirin', dosage: '81mg', frequency: 'Daily', duration: '30 days' }],
      }),
    });
    console.log(`No Diagnosis Status: ${noDiagnosisRes.status}, Message: ${(await noDiagnosisRes.json()).message}`);
    assert(noDiagnosisRes.status === 400, 'Prescription creation without diagnosis returns 400 Bad Request');

    // TEST 6: Empty or missing medicines rejected
    const noMedsRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: patient1Id,
        diagnosis: 'Headache',
        medicines: [],
      }),
    });
    const noMedsData = await noMedsRes.json();
    console.log(`No Medicines Status: ${noMedsRes.status}, Message: ${noMedsData.message}`);
    if (noMedsRes.status === 201) {
      testCleanup.prescriptionIds.push(noMedsData.data._id);
    }
    assert(noMedsRes.status === 400,
      'Prescription creation with empty medicines array rejected with 400',
      `Got status ${noMedsRes.status}`);

    // TEST 7: Invalid medicine object fields (missing dosage, frequency, duration)
    const badMedFieldsRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: patient1Id,
        diagnosis: 'Test Incomplete Meds',
        medicines: [{ name: 'Aspirin' }], // missing dosage, frequency, duration
      }),
    });
    const badMedData = await badMedFieldsRes.json();
    console.log(`Bad Med Fields Status: ${badMedFieldsRes.status}, Message: ${badMedData.message}`);
    if (badMedFieldsRes.status === 201) {
      testCleanup.prescriptionIds.push(badMedData.data._id);
    }
    assert(badMedFieldsRes.status === 400,
      'Medicine object with missing required fields (dosage, frequency, duration) rejected with 400',
      `Got status ${badMedFieldsRes.status}`);

    // TEST 8: Prescriptions associated with UNRELATED appointment
    // Passing a non-existent or someone else's appointmentId
    const fakeApptRxRes = await fetch(`${BASE_URL}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
      body: JSON.stringify({
        patientId: patient1Id,
        appointmentId: '654321098765432109876545', // non-existent appointment
        diagnosis: 'Test Fake Appt',
        medicines: [{ name: 'Aspirin', dosage: '81mg', frequency: 'Daily', duration: '7 days' }],
      }),
    });
    const fakeApptData = await fakeApptRxRes.json();
    console.log(`Fake Appt Rx Status: ${fakeApptRxRes.status}, Message: ${fakeApptData.message}`);
    if (fakeApptRxRes.status === 201) {
      testCleanup.prescriptionIds.push(fakeApptData.data._id);
    }
    assert(fakeApptRxRes.status === 400 || fakeApptRxRes.status === 404,
      'Prescription with non-existent appointmentId rejected with 400 or 404',
      `Got status ${fakeApptRxRes.status}`);

    // TEST 9: Patient can view their own prescription
    if (createdRxId) {
      const p1ViewRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        headers: { 'Authorization': `Bearer ${patient1Token}` },
      });
      assert(p1ViewRxRes.status === 200, 'Patient can view their own prescription (200 OK)');

      // TEST 10: Patient 2 CANNOT view Patient 1's prescription
      const p2ViewRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        headers: { 'Authorization': `Bearer ${patient2Token}` },
      });
      assert(p2ViewRxRes.status === 403, 'Patient cannot view another patient prescription (403 Forbidden)');

      // TEST 11: Doctor 2 (Michael Chen) CANNOT view Doctor 1's prescription
      const doc2ViewRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        headers: { 'Authorization': `Bearer ${doc2Token}` },
      });
      assert(doc2ViewRxRes.status === 403, 'Doctor cannot view another doctor prescription (403 Forbidden)');

      // TEST 12: Admin CAN view any prescription
      const adminViewRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
      });
      assert(adminViewRxRes.status === 200, 'Admin can view any prescription (200 OK)');

      // TEST 13: Doctor 1 can update their own prescription
      const docUpdateRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc1Token}` },
        body: JSON.stringify({ notes: 'Updated notes from Dr. Sarah' }),
      });
      assert(docUpdateRxRes.status === 200, 'Doctor can update their own prescription (200 OK)');

      // TEST 14: Doctor 2 CANNOT update Doctor 1's prescription
      const doc2UpdateRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doc2Token}` },
        body: JSON.stringify({ notes: 'Hacked by Dr. Michael' }),
      });
      assert(doc2UpdateRxRes.status === 403, 'Doctor cannot update another doctor prescription (403 Forbidden)');

      // TEST 15: Patient CANNOT update prescription
      const patientUpdateRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${patient1Token}` },
        body: JSON.stringify({ notes: 'Hacked by patient' }),
      });
      assert(patientUpdateRxRes.status === 403, 'Patient cannot update prescription (403 Forbidden)');

      // TEST 16: Doctor 2 CANNOT delete Doctor 1's prescription
      const doc2DeleteRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${doc2Token}` },
      });
      assert(doc2DeleteRxRes.status === 403, 'Doctor cannot delete another doctor prescription (403 Forbidden)');

      // TEST 17: Doctor 1 can delete their own prescription
      const doc1DeleteRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${doc1Token}` },
      });
      assert(doc1DeleteRxRes.status === 200, 'Doctor can delete their own prescription (200 OK)');

      // Verify it's gone
      const verifyRxRes = await fetch(`${BASE_URL}/prescriptions/${createdRxId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
      });
      assert(verifyRxRes.status === 404, 'Deleted prescription returns 404');
    }

    // TEST 18: Invalid ObjectId for prescription returns 400
    const badRxIdRes = await fetch(`${BASE_URL}/prescriptions/bad-id-string`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(badRxIdRes.status === 400, 'Invalid prescription ObjectId returns 400 Bad Request');

    // TEST 19: Non-existent ObjectId for prescription returns 404
    const nonExistentRxRes = await fetch(`${BASE_URL}/prescriptions/654321098765432109876543`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(nonExistentRxRes.status === 404, 'Non-existent prescription ObjectId returns 404');

  } catch (err) {
    console.error('Fatal error during test run:', err);
  } finally {
    console.log('\nCleaning up prescription test records...');
    try {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
      }
      const User = (await import('../models/User.js')).default;
      const Patient = (await import('../models/Patient.js')).default;
      const Prescription = (await import('../models/Prescription.js')).default;

      if (testCleanup.prescriptionIds.length > 0) {
        await Prescription.deleteMany({ _id: { $in: testCleanup.prescriptionIds } });
      }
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
  console.log(`\n=== PRESCRIPTION MANAGEMENT TEST RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runPrescriptionTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
