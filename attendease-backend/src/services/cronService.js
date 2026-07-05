const cron = require('node-cron');
const AttendanceService = require('./attendanceService');
const logger = require('../utils/logger');

// Run every 5 minutes to check for expired QR sessions and mark missing students as absent
const startCronJobs = () => {
  cron.schedule('*/5 * * * *', async () => {
    logger.info('Running attendance timeout check via cron...');
    try {
      const result = await AttendanceService.processExpiredSessions();
      if (result.success) {
        if (result.totalProcessed > 0) {
          logger.info(`Successfully processed ${result.totalProcessed} expired sessions, marked ${result.totalAbsentMarked} students as absent`);
        } else {
          logger.debug('No expired sessions to process');
        }
      } else {
        logger.error({ err: result.error }, 'Failed to process expired sessions');
      }
    } catch (error) {
      logger.error({ err: error }, 'Error in attendance timeout cron job');
    }
  });
  
  logger.info('Cron jobs started');
};

module.exports = { startCronJobs };
