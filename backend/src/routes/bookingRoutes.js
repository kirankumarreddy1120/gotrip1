const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const Booking = require('../models/Booking');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.create({
      travellerId: req.user._id,
      ...req.body
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ travellerId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
