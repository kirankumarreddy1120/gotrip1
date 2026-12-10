const { registerPushToken } = require('../services/pushTokenService');

async function registerPushTokenController(req, res, next) {
  try {
    const token = String(req.body.pushToken || '').trim();
    if (!token) {
      return res.status(400).json({ success: false, error: { message: 'Push token is required' } });
    }

    const role = String(req.user?.role || 'traveller');
    const result = await registerPushToken(req.user.sub, role, token);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerPushTokenController
};
