const morgan = require('morgan');

function logRequest(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}

module.exports = {
  logRequest,
  httpLogger: morgan('combined')
};
