const levels = { info: 1, warn: 2, error: 3 };
const currentLevel = (process.env.LOG_LEVEL || 'info').toLowerCase();

function shouldLog(level) {
  return levels[level] >= levels[currentLevel] || currentLevel === 'debug';
}

function formatMessage(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const payload = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${payload}`;
}

function log(level, message, meta) {
  if (!shouldLog(level)) {
    return;
  }

  const output = formatMessage(level, message, meta);
  if (level === 'error') {
    console.error(output);
    return;
  }

  if (level === 'warn') {
    console.warn(output);
    return;
  }

  console.log(output);
}

module.exports = {
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta)
};
