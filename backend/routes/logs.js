const express = require('express');
const { saveErrorLog } = require('../services/logService');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { message, stack, context } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: { message: 'Message is required' } });
    }

    const logEntry = await saveErrorLog({ message, stack, context });
    return res.status(201).json({ success: true, data: logEntry });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
