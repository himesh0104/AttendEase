const AttendanceService = require('./attendanceService');

/**
 * Service to handle scheduled background tasks
 */
class SchedulerService {
  constructor() {
    this.intervals = new Map();
    this.isRunning = false;
  }

  /**
   * Start the background scheduler
   * @param {number} intervalMinutes - Interval in minutes to check for expired sessions (default: 5 minutes)
   */
  start(intervalMinutes = 5) {
    if (this.isRunning) {
      console.log('[SchedulerService] Scheduler is already running');
      return;
    }

    console.log(`[SchedulerService] Starting background scheduler with ${intervalMinutes} minute intervals`);
    
    this.isRunning = true;
    
    // Run immediately on start
    this.processExpiredSessions();
    
    // Set up interval
    const intervalMs = intervalMinutes * 60 * 1000;
    const intervalId = setInterval(() => {
      this.processExpiredSessions();
    }, intervalMs);

    this.intervals.set('expiredSessions', intervalId);
    
    console.log('[SchedulerService] Background scheduler started successfully');
  }

  /**
   * Stop the background scheduler
   */
  stop() {
    if (!this.isRunning) {
      console.log('[SchedulerService] Scheduler is not running');
      return;
    }

    console.log('[SchedulerService] Stopping background scheduler');
    
    // Clear all intervals
    this.intervals.forEach((intervalId, name) => {
      clearInterval(intervalId);
      console.log(`[SchedulerService] Cleared interval: ${name}`);
    });
    
    this.intervals.clear();
    this.isRunning = false;
    
    console.log('[SchedulerService] Background scheduler stopped');
  }

  /**
   * Process expired sessions (called by scheduler)
   */
  async processExpiredSessions() {
    try {
      console.log('[SchedulerService] Running expired sessions check...');
      const result = await AttendanceService.processExpiredSessions();
      
      if (result.success) {
        if (result.totalProcessed > 0) {
          console.log(`[SchedulerService] Successfully processed ${result.totalProcessed} expired sessions, marked ${result.totalAbsentMarked} students as absent`);
        } else {
          console.log('[SchedulerService] No expired sessions to process');
        }
      } else {
        console.error('[SchedulerService] Failed to process expired sessions:', result.message);
      }
    } catch (error) {
      console.error('[SchedulerService] Error in processExpiredSessions:', error);
    }
  }

  /**
   * Manually trigger processing of expired sessions
   * @returns {Promise<Object>} - Result of the operation
   */
  async triggerExpiredSessionsProcessing() {
    console.log('[SchedulerService] Manually triggering expired sessions processing');
    return await this.processExpiredSessions();
  }

  /**
   * Get scheduler status
   * @returns {Object} - Scheduler status information
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      activeIntervals: Array.from(this.intervals.keys()),
      intervalCount: this.intervals.size
    };
  }
}

// Create a singleton instance
const schedulerService = new SchedulerService();

module.exports = schedulerService;
