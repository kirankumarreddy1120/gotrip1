const fs = require('fs');
const path = require('path');
const { NODE_ENV } = require('../config/env');

const logDirectory = path.resolve(__dirname, '..', 'logs');
const logFilePath = path.join(logDirectory, 'error.log');

function ensureLogDirectoryExists() {
  if (!fs.existsSync(logDirectory)) {
    fs.mkdirSync(logDirectory, { recursive: true });
  }
}

async function saveErrorLog(logEntry) {
  ensureLogDirectoryExists();
  const entry = {
    timestamp: logEntry.timestamp || new Date().toISOString(),
    environment: NODE_ENV,
    message: logEntry.message,
    stack: logEntry.stack || null,
    context: logEntry.context || null
  };
  const line = `${JSON.stringify(entry)}\n`;
  fs.appendFileSync(logFilePath, line, 'utf8');
  return entry;
}

module.exports = {
  saveErrorLog
};
