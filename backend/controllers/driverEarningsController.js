const { validateDriverEarningsQuery } = require('../validators/driverEarningsValidator');
const { getDriverEarnings, getDriverEarningsHistory } = require('../services/driverEarningsService');

async function getDriverEarningsController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverEarningsQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const earnings = await getDriverEarnings(req.user.sub, validation);

    return res.status(200).json({ success: true, data: earnings });
  } catch (error) {
    return next(error);
  }
}

async function getDriverEarningsHistoryController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverEarningsQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const history = await getDriverEarningsHistory(req.user.sub, validation);

    return res.status(200).json({ success: true, data: history });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDriverEarningsController,
  getDriverEarningsHistoryController
};
