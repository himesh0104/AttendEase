# Attendance Processing System

This document explains the automatic attendance processing system that marks students as absent when QR sessions expire.

## Overview

The system automatically processes expired QR sessions and marks all enrolled students who haven't scanned the QR code as absent. This ensures accurate attendance records without manual intervention.

## Components

### 1. AttendanceService (`src/services/attendanceService.js`)

Main service that handles attendance processing logic:

- **`markAbsentForExpiredSession(sessionId)`**: Marks all enrolled students as absent for a specific expired QR session
- **`processExpiredSessions()`**: Processes all expired QR sessions that haven't been processed yet
- **`getSessionAttendanceStats(sessionId)`**: Gets attendance statistics for a specific QR session

### 2. SchedulerService (`src/services/schedulerService.js`)

Background scheduler that runs periodic checks:

- **`start(intervalMinutes)`**: Starts the background scheduler
- **`stop()`**: Stops the background scheduler
- **`processExpiredSessions()`**: Manually triggers processing of expired sessions
- **`getStatus()`**: Gets current scheduler status

### 3. Database Schema Updates

Added new fields to the `QRSession` model:

- **`processedForAbsent`**: Boolean flag indicating if the session has been processed for absent marking
- **`processedAt`**: Timestamp when the session was processed

## How It Works

### Automatic Processing

1. **Background Scheduler**: Runs every 5 minutes (configurable) to check for expired QR sessions
2. **Expired Session Detection**: Finds QR sessions where `expiresAt < current_time` and `processedForAbsent = false`
3. **Student Identification**: For each expired session, gets all students enrolled in the course
4. **Present Student Filtering**: Identifies students who have already marked attendance (status = 'PRESENT')
5. **Absent Marking**: Creates attendance records with status = 'ABSENT' for remaining students
6. **Session Marking**: Updates the QR session with `processedForAbsent = true` and `processedAt = current_time`

### Manual Processing

Faculty can manually trigger processing through API endpoints:

- **POST** `/api/faculty/attendance/process-expired`: Process all expired sessions
- **POST** `/api/faculty/attendance/sessions/:sessionId/mark-absent`: Process specific session
- **GET** `/api/faculty/attendance/sessions/:sessionId/stats`: Get session statistics

## API Endpoints

### Process All Expired Sessions
```http
POST /api/faculty/attendance/process-expired
Authorization: Bearer <faculty_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Processed 2 expired sessions",
  "totalProcessed": 2,
  "totalAbsentMarked": 15,
  "results": [...]
}
```

### Mark Absent for Specific Session
```http
POST /api/faculty/attendance/sessions/:sessionId/mark-absent
Authorization: Bearer <faculty_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully marked 8 students as absent",
  "processed": true,
  "absentCount": 8,
  "totalEnrolled": 25,
  "presentCount": 17
}
```

### Get Session Statistics
```http
GET /api/faculty/attendance/sessions/:sessionId/stats
Authorization: Bearer <faculty_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "courseName": "Mathematics 101",
    "totalEnrolled": 25,
    "presentCount": 17,
    "absentCount": 8,
    "notMarked": 0,
    "attendanceRate": "68.00",
    "isExpired": true,
    "expiresAt": "2024-01-15T10:30:00Z"
  }
}
```

## Configuration

### Scheduler Interval

The background scheduler runs every 5 minutes by default. To change this:

```javascript
// In server.js
schedulerService.start(10); // Run every 10 minutes
```

### Environment Variables

No additional environment variables are required. The system uses the existing database connection.

## Error Handling

The system includes comprehensive error handling:

- **Database Errors**: Logged and returned with appropriate error messages
- **Session Not Found**: Returns 404 with descriptive message
- **Already Processed**: Skips processing and returns success status
- **Validation Errors**: Returns 400 with validation details

## Logging

All operations are logged with detailed information:

- Session processing start/completion
- Number of students processed
- Error conditions and stack traces
- Scheduler status changes

## Testing

Use the provided test script to verify functionality:

```bash
cd attendease-backend
node test-attendance-processing.js
```

## Monitoring

### Scheduler Status

Check if the background scheduler is running:

```javascript
const status = schedulerService.getStatus();
console.log(status);
// Output: { isRunning: true, activeIntervals: ['expiredSessions'], intervalCount: 1 }
```

### Database Queries

Monitor processed sessions:

```sql
-- Check processed sessions
SELECT id, subject, expiresAt, processedForAbsent, processedAt 
FROM qr_sessions 
WHERE processedForAbsent = true;

-- Check attendance records
SELECT a.status, COUNT(*) as count
FROM attendance a
JOIN qr_sessions q ON a.qrSessionId = q.id
WHERE q.processedForAbsent = true
GROUP BY a.status;
```

## Troubleshooting

### Common Issues

1. **Scheduler Not Running**: Check server logs for startup messages
2. **Sessions Not Processing**: Verify `processedForAbsent` field in database
3. **Missing Students**: Ensure students are properly enrolled in courses
4. **Duplicate Records**: System uses `skipDuplicates: true` to prevent duplicates

### Debug Mode

Enable detailed logging by setting log level in your application.

## Future Enhancements

- Email notifications for faculty when sessions are processed
- Dashboard showing processing statistics
- Configurable processing intervals per course
- Batch processing for large student populations
- Integration with external attendance systems
