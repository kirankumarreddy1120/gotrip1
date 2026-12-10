const { validateDriverEarningsQuery } = require('../validators/driverEarningsValidator');
const { getGuideEarnings, getGuideEarningsHistory } = require('../services/guideEarningsService');

async function getGuideEarningsController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateDriverEarningsQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const earnings = await getGuideEarnings(req.user.sub, validation);

    return res.status(200).json({ success: true, data: earnings });
  } catch (error) {
    return next(error);
  }
}

async function getGuideEarningsHistoryController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateDriverEarningsQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const history = await getGuideEarningsHistory(req.user.sub, validation);

    return res.status(200).json({ success: true, data: history });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGuideEarningsController,
  getGuideEarningsHistoryController
};
