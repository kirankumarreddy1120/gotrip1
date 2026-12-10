const { validateGuideProfileUpdate } = require('../validators/guideProfileValidator');
const { getGuideProfile, updateGuideProfile } = require('../services/guideProfileService');

async function getGuideProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const guide = await getGuideProfile(req.user.sub);

    return res.status(200).json({ success: true, data: guide });
  } catch (error) {
    return next(error);
  }
}

async function updateGuideProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateGuideProfileUpdate(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const guide = await updateGuideProfile(req.user.sub, validation.data);

    return res.status(200).json({ success: true, data: guide });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGuideProfileController,
  updateGuideProfileController
};
