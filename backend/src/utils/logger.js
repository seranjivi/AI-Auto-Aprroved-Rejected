const winston = require('winston');
const config = require('../config');

// Store recent logs in memory for AI logs endpoint
let recentLogs = [];

const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'winsup-crm' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Override log method to capture logs in memory
const originalInfo = logger.info;
logger.info = function(message, meta) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level: 'info',
    message: message,
    ...meta
  };
  
  // Store in recent logs (keep last 50)
  recentLogs.unshift(logEntry);
  if (recentLogs.length > 50) {
    recentLogs = recentLogs.slice(0, 50);
  }
  
  // Call original info method
  return originalInfo.call(this, message, meta);
};

// Add method to get recent logs
logger.getRecentLogs = function() {
  return recentLogs;
};

module.exports = logger;
