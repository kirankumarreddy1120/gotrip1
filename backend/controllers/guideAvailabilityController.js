const { validateGuideAvailabilityUpdate } = require('../validators/guideAvailabilityValidator');
const { updateGuideAvailability } = require('../services/guideAvailabilityService');

async function updateGuideAvailabilityController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateGuideAvailabilityUpdate(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const guide = await updateGuideAvailability(req.user.sub, validation.data);

    return res.status(200).json({ success: true, data: guide });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  updateGuideAvailabilityController
};
