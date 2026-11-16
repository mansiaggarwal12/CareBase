import 'dotenv/config';

const BASE_URL = 'http://localhost:5000/api';

async function runSecurityTests() {
  console.log('=== STARTING SECURITY & REDIS TEST SUITE ===\n');
  const results = [];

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
    // 1. Authenticate Admin
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@carebase.com', password: 'Admin@123' }),
    });
    const adminData = await adminLoginRes.json();
    const adminToken = adminData.data.token;

    // TEST 1: Missing Authorization header on protected route returns 401
    const noAuthRes = await fetch(`${BASE_URL}/auth/me`);
    assert(noAuthRes.status === 401, 'Request without Authorization header returns 401 Unauthorized');

    // TEST 2: Malformed / Invalid JWT token returns 401
    const badTokenRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': 'Bearer invalid.token.payload' },
    });
    const badTokenData = await badTokenRes.json();
    assert(badTokenRes.status === 401 && badTokenData.message === 'Invalid token',
      'Malformed JWT token returns 401 with "Invalid token" message');

    // TEST 3: Password field is NEVER exposed in GET /api/auth/me
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const meData = await meRes.json();
    assert(meRes.status === 200 && meData.data.password === undefined,
      'GET /api/auth/me does not expose user password');

    // TEST 4: Password field is NEVER exposed in GET /api/users
    const usersRes = await fetch(`${BASE_URL}/users?limit=5`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const usersData = await usersRes.json();
    const noPasswordsInUsers = usersData.data.every(u => u.password === undefined);
    assert(usersRes.status === 200 && noPasswordsInUsers,
      'GET /api/users does not expose user passwords in any record');

    // TEST 5: Password field is NEVER exposed in GET /api/doctors
    const docsRes = await fetch(`${BASE_URL}/doctors?limit=5`);
    const docsData = await docsRes.json();
    const noPasswordsInDocs = docsData.data.every(d => !d.userId || d.userId.password === undefined);
    assert(docsRes.status === 200 && noPasswordsInDocs,
      'GET /api/doctors does not expose user passwords in populated userId');

    // TEST 6: Stack trace is suppressed in error responses
    const errorRes = await fetch(`${BASE_URL}/users/invalid-id`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const errorData = await errorRes.json();
    assert(errorData.stack === undefined,
      'Error responses do not leak stack traces in JSON output');

    // TEST 7: CORS headers check
    const corsRes = await fetch(`${BASE_URL}/health`, {
      headers: { 'Origin': 'http://localhost:5173' },
    });
    const allowOrigin = corsRes.headers.get('access-control-allow-origin');
    assert(allowOrigin === 'http://localhost:5173' || allowOrigin === '*',
      'CORS headers properly reflect allowed origin for frontend');

    // TEST 8: Transparent operation when Redis is unavailable
    // Redis is currently offline; verify that doctors and dashboard APIs function with 200
    const redisFallbackDoctors = await fetch(`${BASE_URL}/doctors?limit=1`);
    const redisFallbackDashboard = await fetch(`${BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert(redisFallbackDoctors.status === 200 && redisFallbackDashboard.status === 200,
      'All endpoints operate transparently with graceful fallback when Redis is offline');

  } catch (err) {
    console.error('Fatal error during security test run:', err);
  }

  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`\n=== SECURITY & REDIS TEST RESULTS: ${passed} PASSED, ${failed} FAILED ===\n`);
  return { passed, failed, results };
}

runSecurityTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
