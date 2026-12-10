const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');
const Traveller = require('../models/Traveller');
const Driver = require('../models/Driver');
const Guide = require('../models/Guide');

const router = express.Router();
const ALLOWED_ROLES = ['traveller', 'driver', 'guide', 'admin'];

function createAccessToken(user) {
  return jwt.sign({ sub: user._id, role: user.role, type: 'access' }, JWT_SECRET, { expiresIn: '15m' });
}

function createRefreshToken(user) {
  return jwt.sign({ sub: user._id, role: user.role, type: 'refresh' }, JWT_SECRET, { expiresIn: '30d' });
}

function buildUserPayload(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateRegistrationInput(payload) {
  const fullName = payload?.fullName?.toString().trim();
  const email = payload?.email?.toString().trim().toLowerCase();
  const password = payload?.password?.toString();
  const role = (payload?.role || 'traveller').toString().trim().toLowerCase();

  if (!fullName) {
    return 'fullName is required';
  }

  if (!email || !isValidEmail(email)) {
    return 'A valid email is required';
  }

  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }

  if (!ALLOWED_ROLES.includes(role)) {
    return 'Role must be traveller, driver, guide, or admin';
  }

  return null;
}

function validateLoginInput(payload) {
  const email = payload?.email?.toString().trim().toLowerCase();
  const password = payload?.password?.toString();

  if (!email || !isValidEmail(email)) {
    return 'A valid email is required';
  }

  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }

  return null;
}

async function issueTokens(user) {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const refreshTokenHash = await bcrypt.hash(refreshToken, 12);

  user.refreshTokenHash = refreshTokenHash;
  user.lastLoginAt = new Date();
  await user.save();

  return { accessToken, refreshToken };
}

router.post('/register', async (req, res) => {
  try {
    const validationError = validateRegistrationInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { fullName, email, password, phone, role = 'traveller' } = req.body;
    const normalizedEmail = email.toString().trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName: fullName.toString().trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone?.toString().trim(),
      role: role.toString().trim().toLowerCase(),
      isActive: true
    });

    if (role === 'traveller') {
      await Traveller.create({ userId: user._id });
    } else if (role === 'driver') {
      await Driver.create({ userId: user._id });
    } else if (role === 'guide') {
      await Guide.create({ userId: user._id });
    }

    const { accessToken, refreshToken } = await issueTokens(user);

    res.status(201).json({
      token: accessToken,
      accessToken,
      refreshToken,
      user: buildUserPayload(user)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const validationError = validateLoginInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.toString().trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isActive === false) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const { accessToken, refreshToken } = await issueTokens(user);

    res.json({
      token: accessToken,
      accessToken,
      refreshToken,
      user: buildUserPayload(user)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    const payload = jwt.verify(refreshToken, JWT_SECRET);
    if (payload.type !== 'refresh') {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const { accessToken, refreshToken: nextRefreshToken } = await issueTokens(user);

    res.json({
      token: accessToken,
      accessToken,
      refreshToken: nextRefreshToken,
      user: buildUserPayload(user)
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

router.post('/logout', authMiddleware, async (req, res) => {
  try {
    req.user.refreshTokenHash = null;
    await req.user.save();
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: buildUserPayload(req.user) });
});

module.exports = router;
