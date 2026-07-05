const cron = require('node-cron');
const AttendanceService = require('./attendanceService');
const logger = require('../lib/logger');

class SchedulerService {
  constructor() {
    this.tasks = new Map();
    this.isRunning = false;
  }

  start(intervalMinutes = 5) {
    if (this.isRunning) {
      logger.info('Scheduler is already running');
      return;
    }

    logger.info(`Starting background scheduler with ${intervalMinutes} minute intervals`);
    this.isRunning = true;
    
    // Run immediately on start
    this.processExpiredSessions();
    
    // node-cron syntax for every X minutes
    const cronExpression = `*/${intervalMinutes} * * * *`;
    const task = cron.schedule(cronExpression, async () => {
      await this.processExpiredSessions();
    });

    this.tasks.set('expiredSessions', task);
    logger.info('Background scheduler started successfully');
  }

  stop() {
    if (!this.isRunning) {
      logger.info('Scheduler is not running');
      return;
    }

    logger.info('Stopping background scheduler');
    
    this.tasks.forEach((task, name) => {
      task.stop();
      logger.info(`Stopped cron task: ${name}`);
    });
    
    this.tasks.clear();
    this.isRunning = false;
    
    logger.info('Background scheduler stopped');
  }

  async processExpiredSessions() {
    try {
      logger.info('Running expired sessions check...');
      const result = await AttendanceService.processExpiredSessions();
      
      if (result.success) {
        if (result.totalProcessed > 0) {
          logger.info(`Successfully processed ${result.totalProcessed} expired sessions, marked ${result.totalAbsentMarked} students as absent`);
        } else {
          logger.info('No expired sessions to process');
        }
      } else {
        logger.error('Failed to process expired sessions: ' + result.message);
      }
    } catch (error) {
      logger.error({ err: error }, 'Error in processExpiredSessions');
    }
  }

  async triggerExpiredSessionsProcessing() {
    logger.info('Manually triggering expired sessions processing');
    return await this.processExpiredSessions();
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      activeTasks: Array.from(this.tasks.keys()),
      taskCount: this.tasks.size
    };
  }
}

const schedulerService = new SchedulerService();
module.exports = schedulerService;
