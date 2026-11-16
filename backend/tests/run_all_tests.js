import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const suites = [
  { name: 'Doctor Management', file: 'test_doctors.js' },
  { name: 'Patient Profile & Medical History', file: 'test_patients.js' },
  { name: 'Prescription Lifecycle & Authorization', file: 'test_prescriptions.js' },
  { name: 'Appointment Gaps & Availability Scheduling', file: 'test_appointments_gaps.js' },
  { name: 'Documents & Analytics Dashboards', file: 'test_documents_and_dashboard.js' },
  { name: 'Security, Data Leak Prevention & Redis Fallback', file: 'test_security_and_redis.js' },
];

async function runSuite(suite) {
  return new Promise((resolve) => {
    console.log(`\n============================================================`);
    console.log(`RUNNING SUITE: ${suite.name} (${suite.file})`);
    console.log(`============================================================\n`);

    const child = spawn(process.execPath, [path.join(__dirname, suite.file)], {
      stdio: 'inherit',
    });

    child.on('close', (code) => {
      resolve({ name: suite.name, file: suite.file, exitCode: code });
    });
  });
}

async function runAll() {
  console.log('############################################################');
  console.log('   CAREBASE MASTER REGRESSION & VERIFICATION TEST RUNNER    ');
  console.log('############################################################');

  const results = [];
  for (const suite of suites) {
    const res = await runSuite(suite);
    results.push(res);
  }

  console.log('\n\n============================================================');
  console.log('                   MASTER TEST SUMMARY                      ');
  console.log('============================================================');
  let allPassed = true;
  for (const r of results) {
    const status = r.exitCode === 0 ? 'PASSED' : 'FAILED';
    if (r.exitCode !== 0) allPassed = false;
    console.log(`  [${status}] ${r.name.padEnd(50)} (exit code: ${r.exitCode})`);
  }
  console.log('============================================================');
  console.log(`FINAL RESULT: ${allPassed ? 'ALL TEST SUITES PASSED (100%)' : 'SOME TEST SUITES FAILED'}`);
  console.log('============================================================\n');

  process.exit(allPassed ? 0 : 1);
}

runAll();
