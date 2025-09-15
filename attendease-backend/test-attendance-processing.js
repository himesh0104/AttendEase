const AttendanceService = require('./src/services/attendanceService');
const schedulerService = require('./src/services/schedulerService');

/**
 * Test script for attendance processing functionality
 */
async function testAttendanceProcessing() {
  console.log('=== Testing Attendance Processing ===\n');

  try {
    // Test 1: Get scheduler status
    console.log('1. Testing scheduler status...');
    const status = schedulerService.getStatus();
    console.log('Scheduler Status:', status);
    console.log('');

    // Test 2: Process expired sessions
    console.log('2. Testing expired sessions processing...');
    const result = await AttendanceService.processExpiredSessions();
    console.log('Process Expired Sessions Result:', JSON.stringify(result, null, 2));
    console.log('');

    // Test 3: Test with a specific session ID (if you have one)
    // Replace 'your-session-id-here' with an actual session ID from your database
    const testSessionId = 'your-session-id-here';
    if (testSessionId !== 'your-session-id-here') {
      console.log('3. Testing specific session processing...');
      const sessionResult = await AttendanceService.markAbsentForExpiredSession(testSessionId);
      console.log('Session Processing Result:', JSON.stringify(sessionResult, null, 2));
      console.log('');

      console.log('4. Testing session statistics...');
      const statsResult = await AttendanceService.getSessionAttendanceStats(testSessionId);
      console.log('Session Stats Result:', JSON.stringify(statsResult, null, 2));
    } else {
      console.log('3. Skipping specific session test (no session ID provided)');
    }

    console.log('\n=== Test Completed Successfully ===');

  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

// Run the test
if (require.main === module) {
  testAttendanceProcessing()
    .then(() => {
      console.log('Test script finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test script failed:', error);
      process.exit(1);
    });
}

module.exports = testAttendanceProcessing;
