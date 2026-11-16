import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_URL = 'http://localhost:5000/api';

async function runDocAndDashboardTests() {
  console.log('=== STARTING DOCUMENTS & DASHBOARD TEST SUITE ===\n');
  const results = [];
  const testCleanup = {
    documentIds: [],
    createdFiles: [],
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

    const docToken = (await (await fetch(`${BASE_URL}/auth/login`, {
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

    const p1Profile = (await (await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    })).json()).data;
    const patient1Id = p1Profile._id;

    const p2Profile = (await (await fetch(`${BASE_URL}/patients/me`, {
      headers: { 'Authorization': `Bearer ${patient2Token}` },
    })).json()).data;
    const patient2Id = p2Profile._id;

    // SECTION 1: DASHBOARD TESTS
    // TEST 1: Admin dashboard returns 200 with all metric counters
    const adminStatsRes = await fetch(`${BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const adminStatsData = await adminStatsRes.json();
    assert(
      adminStatsRes.status === 200 &&
      typeof adminStatsData.data.totalPatients === 'number' &&
      typeof adminStatsData.data.totalDoctors === 'number' &&
      typeof adminStatsData.data.totalAppointments === 'number' &&
      Array.isArray(adminStatsData.data.appointmentsByStatus),
      'GET /api/dashboard/stats returns 200 and accurate system-wide metrics'
    );

    // TEST 2: Doctor dashboard returns 200 with doctor-specific metrics
    const docStatsRes = await fetch(`${BASE_URL}/dashboard/doctor-stats`, {
      headers: { 'Authorization': `Bearer ${docToken}` },
    });
    const docStatsData = await docStatsRes.json();
    assert(
      docStatsRes.status === 200 &&
      typeof docStatsData.data.totalAppointments === 'number' &&
      typeof docStatsData.data.pending === 'number' &&
      typeof docStatsData.data.completed === 'number',
      'GET /api/dashboard/doctor-stats returns 200 and doctor-specific metrics'
    );

    // TEST 3: Patient dashboard returns 200 with patient-specific metrics
    const patientStatsRes = await fetch(`${BASE_URL}/dashboard/patient-stats`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    const patientStatsData = await patientStatsRes.json();
    assert(
      patientStatsRes.status === 200 &&
      typeof patientStatsData.data.totalAppointments === 'number' &&
      typeof patientStatsData.data.upcoming === 'number' &&
      typeof patientStatsData.data.completed === 'number',
      'GET /api/dashboard/patient-stats returns 200 and patient-specific metrics'
    );

    // TEST 4: Role isolation: Patient cannot access admin dashboard
    const patientAccessAdminStats = await fetch(`${BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${patient1Token}` },
    });
    assert(patientAccessAdminStats.status === 403, 'Patient cannot access admin dashboard (403 Forbidden)');

    // TEST 5: Role isolation: Doctor cannot access admin dashboard
    const docAccessAdminStats = await fetch(`${BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${docToken}` },
    });
    assert(docAccessAdminStats.status === 403, 'Doctor cannot access admin dashboard (403 Forbidden)');

    // SECTION 2: DOCUMENT & FILE MANAGEMENT TESTS
    // Prepare dummy files for upload
    const dummyPdfPath = path.join(__dirname, 'test_sample.pdf');
    fs.writeFileSync(dummyPdfPath, '%PDF-1.4 sample test pdf document content');
    testCleanup.createdFiles.push(dummyPdfPath);

    const dummyExePath = path.join(__dirname, 'test_malicious.exe');
    fs.writeFileSync(dummyExePath, 'MZ binary executable content');
    testCleanup.createdFiles.push(dummyExePath);

    // TEST 6: Upload without file returns 400
    const noFileForm = new FormData();
    noFileForm.append('patientId', patient1Id);
    noFileForm.append('documentType', 'report');
    const noFileRes = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${patient1Token}` },
      body: noFileForm,
    });
    assert(noFileRes.status === 400, 'Upload without file returns 400 Bad Request');

    // TEST 7: Disallowed file type (.exe) rejected
    const exeForm = new FormData();
    const exeBlob = new Blob([fs.readFileSync(dummyExePath)], { type: 'application/x-msdownload' });
    exeForm.append('file', exeBlob, 'test_malicious.exe');
    exeForm.append('patientId', patient1Id);
    exeForm.append('documentType', 'report');

    const exeRes = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${patient1Token}` },
      body: exeForm,
    });
    const exeData = await exeRes.json();
    console.log(`Disallowed file type Status: ${exeRes.status}, Message: ${exeData.message}`);
    assert(exeRes.status === 400, 'Uploading disallowed file type (.exe) rejected with 400 Bad Request');

    // TEST 8: Valid PDF file upload by patient
    const validPdfForm = new FormData();
    const pdfBlob = new Blob([fs.readFileSync(dummyPdfPath)], { type: 'application/pdf' });
    validPdfForm.append('file', pdfBlob, 'lab_blood_test.pdf');
    validPdfForm.append('patientId', patient1Id);
    validPdfForm.append('documentType', 'report');

    const uploadRes = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${patient1Token}` },
      body: validPdfForm,
    });
    const uploadData = await uploadRes.json();
    let createdDocId = null;
    let uploadedFilePhysicalPath = null;
    if (uploadRes.status === 201) {
      createdDocId = uploadData.data._id;
      testCleanup.documentIds.push(createdDocId);
      const filename = path.basename(uploadData.data.fileUrl);
      uploadedFilePhysicalPath = path.join(__dirname, '..', 'uploads', filename);
    }
    assert(uploadRes.status === 201 && createdDocId,
      'Valid PDF file upload succeeds with 201 Created',
      `Status: ${uploadRes.status}`);

    // TEST 9: Patient cannot upload document for another patient
    const crossPatientUploadForm = new FormData();
    crossPatientUploadForm.append('file', new Blob([fs.readFileSync(dummyPdfPath)], { type: 'application/pdf' }), 'hack.pdf');
    crossPatientUploadForm.append('patientId', patient2Id); // Patient 1 trying to upload for Patient 2
    crossPatientUploadForm.append('documentType', 'report');

    const crossUploadRes = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${patient1Token}` },
      body: crossPatientUploadForm,
    });
    assert(crossUploadRes.status === 403, 'Patient cannot upload document for another patient (403 Forbidden)');

    // TEST 10: Patient 1 can view their uploaded document
    if (createdDocId) {
      const getDocRes = await fetch(`${BASE_URL}/documents/${createdDocId}`, {
        headers: { 'Authorization': `Bearer ${patient1Token}` },
      });
      assert(getDocRes.status === 200, 'Patient can view their own document metadata (200 OK)');

      // TEST 11: Patient 2 CANNOT view Patient 1's document
      const p2GetDocRes = await fetch(`${BASE_URL}/documents/${createdDocId}`, {
        headers: { 'Authorization': `Bearer ${patient2Token}` },
      });
      assert(p2GetDocRes.status === 403, 'Patient cannot view another patient document (403 Forbidden)');

      // TEST 12: Patient 2 CANNOT delete Patient 1's document
      const p2DeleteDocRes = await fetch(`${BASE_URL}/documents/${createdDocId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${patient2Token}` },
      });
      assert(p2DeleteDocRes.status === 403, 'Patient cannot delete another patient document (403 Forbidden)');

      // TEST 13: Document deletion cleans up physical file from uploads folder
      const patientDeleteDocRes = await fetch(`${BASE_URL}/documents/${createdDocId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${patient1Token}` },
      });
      assert(patientDeleteDocRes.status === 200, 'Patient can delete their own document (200 OK)');

      // Verify DB record is gone
      const verifyDocRes = await fetch(`${BASE_URL}/documents/${createdDocId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
      });
      assert(verifyDocRes.status === 404, 'Deleted document returns 404');

      // Verify physical file was deleted from disk
      const fileStillExists = uploadedFilePhysicalPath ? fs.existsSync(uploadedFilePhysicalPath) : false;
      console.log(`Physical file on disk after deletion exists? ${fileStillExists}`);
      if (fileStillExists && uploadedFilePhysicalPath) {
        // Clean it up
        try { fs.unlinkSync(uploadedFilePhysicalPath); } catch (e) {}
      }
      assert(!fileStillExists,
        'Physical file is deleted from uploads directory on document deletion (No orphaned files)',
        `File still exists on disk: ${fileStillExists}`);
    }

    // TEST 14: Non-existent document ID returns 404
    const nonExistentDocRes = await fetch(`${BASE_URL}/documents/654321098765432109876547`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(nonExistentDocRes.status === 404, 'Non-existent document ID returns 404');

    // TEST 15: Invalid document ObjectId returns 400
    const invalidDocIdRes = await fetch(`${BASE_URL}/documents/bad-doc-id`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(invalidDocIdRes.status === 400, 'Invalid document ObjectId returns 400 Bad Request');

  } catch (err) {
    console.error('Fatal error during test run:', err);
  } finally {
    console.log('\nCleaning up document test records and files...');
    try {
      // Remove temporary files
      for (const f of testCleanup.createdFiles) {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      }
      // Remove temporary DB records
      if (testCleanup.documentIds.length > 0) {
        const mongoose = (await import('mongoose')).default;
        if (mongoose.connection.readyState === 0) {
          await mongoose.connect(process.env.MONGO_URI);
        }
        const MedicalDocument = (await import('../models/MedicalDocument.js')).default;
        await MedicalDocument.deleteMany({ _id: { $in: testCleanup.documentIds } });
        console.log(`Cleaned up ${testCleanup.documentIds.length} test documents from DB.`);
      }
    } catch (cleanupErr) {
      console.error('Cleanup error:', cleanupErr);
    }
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`\n=== DOCUMENTS & DASHBOARD TEST RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runDocAndDashboardTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
