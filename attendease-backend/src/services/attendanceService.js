const prisma = require('../lib/prisma');

/**
 * Service to handle attendance-related background tasks
 */
class AttendanceService {
  /**
   * Mark all enrolled students as absent for expired QR sessions
   * @param {string} qrSessionId - The ID of the expired QR session
   * @returns {Promise<Object>} - Result of the operation
   */
  static async markAbsentForExpiredSession(qrSessionId) {
    try {
      console.log(`[AttendanceService] Processing expired QR session: ${qrSessionId}`);
      
      // Get the QR session details
      const qrSession = await prisma.qRSession.findUnique({
        where: { id: qrSessionId },
        include: {
          course: {
            include: {
              students: true
            }
          }
        }
      });

      if (!qrSession) {
        console.log(`[AttendanceService] QR session not found: ${qrSessionId}`);
        return { success: false, message: 'QR session not found' };
      }

      // Check if this session has already been processed
      if (qrSession.processedForAbsent) {
        console.log(`[AttendanceService] Session already processed for absent marking: ${qrSessionId}`);
        return { success: true, message: 'Session already processed', processed: true };
      }

      // Get all students enrolled in the course
      const enrolledStudents = qrSession.course.students;
      console.log(`[AttendanceService] Found ${enrolledStudents.length} enrolled students for course: ${qrSession.course.name}`);

      // Get students who have already marked attendance (PRESENT)
      const presentStudents = await prisma.attendance.findMany({
        where: {
          qrSessionId: qrSessionId,
          status: 'PRESENT'
        },
        select: { student_id: true }
      });

      const presentStudentIds = new Set(presentStudents.map(att => att.student_id));
      console.log(`[AttendanceService] Found ${presentStudentIds.size} students already marked present`);

      // Find students who haven't marked attendance (should be marked absent)
      const absentStudents = enrolledStudents.filter(
        student => !presentStudentIds.has(student.id)
      );

      console.log(`[AttendanceService] Marking ${absentStudents.length} students as absent`);

      if (absentStudents.length === 0) {
        return { success: true, message: 'No students to mark as absent', processed: true };
      }

      // Create attendance records for absent students
      const attendanceRecords = absentStudents.map(student => ({
        student_id: student.id,
        course_id: qrSession.courseId,
        qrSessionId: qrSessionId,
        date: qrSession.date,
        status: 'ABSENT'
      }));

      // Batch insert attendance records
      const result = await prisma.attendance.createMany({
        data: attendanceRecords,
        skipDuplicates: true
      });

      // Mark the session as processed
      await prisma.qRSession.update({
        where: { id: qrSessionId },
        data: {
          processedForAbsent: true,
          processedAt: new Date()
        }
      });

      console.log(`[AttendanceService] Successfully marked ${result.count} students as absent for session: ${qrSessionId}`);

      return {
        success: true,
        message: `Successfully marked ${result.count} students as absent`,
        processed: true,
        absentCount: result.count,
        totalEnrolled: enrolledStudents.length,
        presentCount: presentStudentIds.size
      };

    } catch (error) {
      console.error(`[AttendanceService] Error marking absent for session ${qrSessionId}:`, error);
      return {
        success: false,
        message: 'Failed to mark students as absent',
        error: error.message
      };
    }
  }

  /**
   * Process all expired QR sessions that haven't been processed yet
   * @returns {Promise<Object>} - Result of the operation
   */
  static async processExpiredSessions() {
    try {
      console.log('[AttendanceService] Starting to process expired QR sessions');
      
      const now = new Date();
      
      // Find all expired QR sessions that haven't been processed for absent marking
      const expiredSessions = await prisma.qRSession.findMany({
        where: {
          expiresAt: {
            lt: now
          },
          processedForAbsent: false
        },
        include: {
          course: {
            include: {
              students: true
            }
          }
        }
      });

      console.log(`[AttendanceService] Found ${expiredSessions.length} expired QR sessions`);

      const results = [];
      let totalProcessed = 0;
      let totalAbsentMarked = 0;

      for (const session of expiredSessions) {
        const result = await this.markAbsentForExpiredSession(session.id);
        results.push({
          sessionId: session.id,
          courseName: session.subject,
          result
        });

        if (result.success && result.processed) {
          totalProcessed++;
          totalAbsentMarked += result.absentCount || 0;
        }
      }

      console.log(`[AttendanceService] Processed ${totalProcessed} sessions, marked ${totalAbsentMarked} students as absent`);

      return {
        success: true,
        message: `Processed ${totalProcessed} expired sessions`,
        totalProcessed,
        totalAbsentMarked,
        results
      };

    } catch (error) {
      console.error('[AttendanceService] Error processing expired sessions:', error);
      return {
        success: false,
        message: 'Failed to process expired sessions',
        error: error.message
      };
    }
  }

  /**
   * Get statistics about attendance for a specific QR session
   * @param {string} qrSessionId - The ID of the QR session
   * @returns {Promise<Object>} - Attendance statistics
   */
  static async getSessionAttendanceStats(qrSessionId) {
    try {
      const session = await prisma.qRSession.findUnique({
        where: { id: qrSessionId },
        include: {
          course: {
            include: {
              students: true
            }
          },
          attendance: {
            include: {
              students: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          }
        }
      });

      if (!session) {
        return { success: false, message: 'QR session not found' };
      }

      const totalEnrolled = session.course.students.length;
      const presentCount = session.attendance.filter(att => att.status === 'PRESENT').length;
      const absentCount = session.attendance.filter(att => att.status === 'ABSENT').length;
      const notMarked = totalEnrolled - presentCount - absentCount;

      return {
        success: true,
        data: {
          sessionId: qrSessionId,
          courseName: session.subject,
          totalEnrolled,
          presentCount,
          absentCount,
          notMarked,
          attendanceRate: totalEnrolled > 0 ? ((presentCount / totalEnrolled) * 100).toFixed(2) : 0,
          isExpired: new Date() > session.expiresAt,
          expiresAt: session.expiresAt
        }
      };

    } catch (error) {
      console.error(`[AttendanceService] Error getting session stats for ${qrSessionId}:`, error);
      return {
        success: false,
        message: 'Failed to get session statistics',
        error: error.message
      };
    }
  }
}

module.exports = AttendanceService;
