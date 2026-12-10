const { validateGuideTourRequestQuery } = require('../validators/guideTourRequestValidator');
const { getGuideTourRequests } = require('../services/guideTourRequestService');

async function getGuideTourRequestsController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateGuideTourRequestQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const tourRequests = await getGuideTourRequests(req.user.sub, validation);

    return res.status(200).json({
      success: true,
      data: tourRequests.data,
      pagination: tourRequests.pagination
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGuideTourRequestsController
};
