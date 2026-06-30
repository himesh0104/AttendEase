/**
 * Concurrent Attendance Scan Test
 *
 * Verifies that the @@unique([student_id, qrSessionId]) constraint
 * prevents duplicate attendance records when two concurrent requests
 * hit /student/scan-qr simultaneously.
 *
 * Usage: node scripts/test-concurrent-scan.js <BASE_URL> <TOKEN> <SESSION_ID>
 * Example: node scripts/test-concurrent-scan.js http://localhost:5000/api eyJhbG... abc-123-def
 */

const BASE_URL = process.argv[2] || 'http://localhost:5000/api';
const TOKEN = process.argv[3];
const SESSION_ID = process.argv[4];

if (!TOKEN || !SESSION_ID) {
  console.error('Usage: node scripts/test-concurrent-scan.js <BASE_URL> <TOKEN> <SESSION_ID>');
  console.error('  TOKEN     = JWT token for a student user');
  console.error('  SESSION_ID = a valid, active QR session ID');
  process.exit(1);
}

async function scanQR() {
  const res = await fetch(`${BASE_URL}/student/scan-qr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({ sessionId: SESSION_ID }),
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function main() {
  console.log('Firing 2 concurrent scan-qr requests...\n');

  const [r1, r2] = await Promise.all([scanQR(), scanQR()]);

  console.log('Request 1:', r1.status, JSON.stringify(r1.body));
  console.log('Request 2:', r2.status, JSON.stringify(r2.body));

  const statuses = [r1.status, r2.status].sort();

  if (statuses[0] === 200 && statuses[1] === 409) {
    console.log('\n✅ PASS: One request succeeded (200), the other was correctly rejected (409).');
  } else if (statuses[0] === 200 && statuses[1] === 200) {
    console.log('\n❌ FAIL: Both requests succeeded — race condition NOT fixed.');
    process.exit(1);
  } else if (statuses[0] === 409 && statuses[1] === 409) {
    console.log('\n⚠️  Both requests returned 409 — attendance was already marked before this test.');
  } else {
    console.log(`\n⚠️  Unexpected statuses: ${statuses.join(', ')} — check server logs.`);
  }
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
