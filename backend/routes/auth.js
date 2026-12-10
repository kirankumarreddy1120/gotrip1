const express = require('express');
const jwt = require('jsonwebtoken');
const { authenticate, authorizeRoles, createAccessToken, createRefreshToken, verifyToken } = require('../middlewares/auth');
const { REFRESH_TOKEN_SECRET, NODE_ENV, COOKIE_SECURE } = require('../config/env');
const { Traveller, Driver, Guide } = require('../models');

const router = express.Router();
const passwordResetStore = new Map();

function normalizeEmail(email) {
  return email.toString().trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function setPasswordResetOtp(email, otp) {
  const normalizedEmail = normalizeEmail(email);
  passwordResetStore.set(normalizedEmail, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000
  });
}

function getPasswordResetOtp(email) {
  const normalizedEmail = normalizeEmail(email);
  return passwordResetStore.get(normalizedEmail);
}

function deletePasswordResetOtp(email) {
  const normalizedEmail = normalizeEmail(email);
  passwordResetStore.delete(normalizedEmail);
}

function setAuthCookies(res, accessToken, refreshToken) {
  const secure = NODE_ENV === 'production' || COOKIE_SECURE;
  const baseOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/'
  };

  res.cookie('accessToken', accessToken, { ...baseOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...baseOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });
}

function clearAuthCookies(res) {
  const secure = NODE_ENV === 'production' || COOKIE_SECURE;
  const baseOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/'
  };

  res.clearCookie('accessToken', baseOptions);
  res.clearCookie('refreshToken', baseOptions);
}

async function findUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  const [traveller, driver, guide] = await Promise.all([
    Traveller.findOne({ email: normalizedEmail }),
    Driver.findOne({ email: normalizedEmail }),
    Guide.findOne({ email: normalizedEmail })
  ]);

  return traveller || driver || guide;
}

async function createUserRecord(role, payload) {
  const normalizedEmail = normalizeEmail(payload.email);

  if (role === 'traveller') {
    return Traveller.create({
      name: payload.name,
      email: normalizedEmail,
      phone: payload.phone,
      password: payload.password,
      role: 'traveller'
    });
  }

  if (role === 'driver') {
    return Driver.create({
      driverId: payload.driverId,
      name: payload.name,
      email: normalizedEmail,
      phone: payload.phone,
      password: payload.password,
      licenseNumber: payload.licenseNumber,
      vehicleNumber: payload.vehicleNumber,
      vehicleType: payload.vehicleType,
      role: 'driver'
    });
  }

  return Guide.create({
    guideId: payload.guideId,
    name: payload.name,
    email: normalizedEmail,
    phone: payload.phone,
    password: payload.password,
    languages: payload.languages || [],
    experience: payload.experience || 0,
    governmentId: payload.governmentId,
    role: 'guide'
  });
}

router.post('/register/traveller', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, error: { message: 'Name, email, phone, and password are required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 6 characters long' } });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, error: { message: 'Email already registered' } });
    }

    const user = await createUserRecord('traveller', { name, email, phone, password });
    const accessToken = createAccessToken({ _id: user._id, role: user.role, model: 'Traveller' });
    const refreshToken = createRefreshToken({ _id: user._id, role: user.role, model: 'Traveller' });
    setAuthCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
      },
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/register/driver', async (req, res) => {
  try {
    const { name, email, phone, password, driverId, licenseNumber, vehicleNumber, vehicleType } = req.body;

    if (!name || !email || !phone || !password || !driverId || !licenseNumber || !vehicleNumber || !vehicleType) {
      return res.status(400).json({ success: false, error: { message: 'All driver fields are required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 6 characters long' } });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, error: { message: 'Email already registered' } });
    }

    const user = await createUserRecord('driver', { name, email, phone, password, driverId, licenseNumber, vehicleNumber, vehicleType });
    const accessToken = createAccessToken({ _id: user._id, role: user.role, model: 'Driver' });
    const refreshToken = createRefreshToken({ _id: user._id, role: user.role, model: 'Driver' });
    setAuthCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
      },
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/register/guide', async (req, res) => {
  try {
    const { name, email, phone, password, guideId, governmentId, languages, experience } = req.body;

    if (!name || !email || !phone || !password || !guideId || !governmentId) {
      return res.status(400).json({ success: false, error: { message: 'All guide fields are required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 6 characters long' } });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ success: false, error: { message: 'Email already registered' } });
    }

    const user = await createUserRecord('guide', { name, email, phone, password, guideId, governmentId, languages, experience });
    const accessToken = createAccessToken({ _id: user._id, role: user.role, model: 'Guide' });
    const refreshToken = createRefreshToken({ _id: user._id, role: user.role, model: 'Guide' });
    setAuthCookies(res, accessToken, refreshToken);

    return res.status(201).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
      },
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: { message: 'Email and password are required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, error: { message: 'Invalid credentials' } });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: { message: 'Invalid credentials' } });
    }

    const accessToken = createAccessToken({ _id: user._id, role: user.role, model: user.constructor.modelName });
    const refreshToken = createRefreshToken({ _id: user._id, role: user.role, model: user.constructor.modelName });
    setAuthCookies(res, accessToken, refreshToken);

    return res.status(200).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
      },
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, error: { message: 'Refresh token is required' } });
    }

    const payload = verifyToken(refreshToken, REFRESH_TOKEN_SECRET);
    const accessToken = createAccessToken({ _id: payload.sub, role: payload.role, model: payload.model || 'Traveller' });

    return res.status(200).json({
      success: true,
      data: {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: '15m'
      }
    });
  } catch (error) {
    return res.status(401).json({ success: false, error: { message: 'Invalid or expired refresh token' } });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, error: { message: 'Email is required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'No account found with that email' } });
    }

    const otp = generateOtp();
    setPasswordResetOtp(email, otp);

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        otp,
        expiresInMinutes: 10,
        email: user.email,
        note: 'In production this would be sent via email.'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, error: { message: 'Email, OTP, and new password are required' } });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: { message: 'A valid email is required' } });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 6 characters long' } });
    }

    const resetRequest = getPasswordResetOtp(email);
    if (!resetRequest) {
      return res.status(400).json({ success: false, error: { message: 'OTP not found or already expired' } });
    }

    if (Date.now() > resetRequest.expiresAt) {
      deletePasswordResetOtp(email);
      return res.status(400).json({ success: false, error: { message: 'OTP has expired' } });
    }

    if (resetRequest.otp !== otp) {
      return res.status(400).json({ success: false, error: { message: 'Invalid OTP' } });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'No account found with that email' } });
    }

    user.password = newPassword;
    await user.save();
    deletePasswordResetOtp(email);

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message } });
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookies(res);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

router.get('/me', authenticate, (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
});

router.get('/admin', authenticate, authorizeRoles('admin'), (req, res) => {
  return res.status(200).json({ success: true, message: 'Admin access granted' });
});

module.exports = router;
