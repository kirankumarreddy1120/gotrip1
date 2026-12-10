const { validateTripPlanPayload } = require('../validators/tripPlannerValidator');
const { createTripPlan, getTripPlan, updateTripPlan, deleteTripPlan } = require('../services/tripPlannerService');

async function createTripPlanController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateTripPlanPayload(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const tripPlan = await createTripPlan(req.user.sub, validation.data);
    return res.status(201).json({ success: true, data: tripPlan });
  } catch (error) {
    return next(error);
  }
}

async function getTripPlanController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const tripPlan = await getTripPlan(req.params.id, req.user.sub);
    return res.status(200).json({ success: true, data: tripPlan });
  } catch (error) {
    return next(error);
  }
}

async function updateTripPlanController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateTripPlanPayload(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const tripPlan = await updateTripPlan(req.params.id, req.user.sub, validation.data);
    return res.status(200).json({ success: true, data: tripPlan });
  } catch (error) {
    return next(error);
  }
}

async function deleteTripPlanController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    await deleteTripPlan(req.params.id, req.user.sub);
    return res.status(200).json({ success: true, message: 'Trip plan deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createTripPlanController,
  getTripPlanController,
  updateTripPlanController,
  deleteTripPlanController
};
