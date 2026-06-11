// ═══════════════════════════════════════════════════
// routes/auth.js
// ═══════════════════════════════════════════════════
const express  = require('express');
const router   = express.Router();
const rateLimit = require('express-rate-limit');
const { createOTP, verifyOTP, getResendInfo } = require('../utils/otp');
const { sendSMS, SMS_TEMPLATES } = require('../utils/sms');
const { sendOTPEmail } = require('../config/mailer');
const { protect, signToken } = require('../middleware/auth');

let User;
try { User = require('../models/User'); } catch(_) {}

// Strict rate limit for OTP endpoint
const otpLimiter = rateLimit({
  windowMs : 5 * 60 * 1000,   // 5 minutes
  max      : 5,
  message  : { success: false, message: 'Too many OTP requests. Please wait 5 minutes.' }
});

// ── POST /api/auth/send-otp ─────────────────────
// Body: { phone, email?, purpose: 'signup'|'login' }
router.post('/send-otp', otpLimiter, async (req, res) => {
  try {
    const { phone, email, purpose = 'login' } = req.body;

    if (!phone || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit mobile number.' });
    }

    // Check resend cooldown
    const resendInfo = getResendInfo(phone);
    if (!resendInfo.canResend) {
      return res.status(429).json({ success: false, message: `Please wait ${resendInfo.wait}s before resending.`, wait: resendInfo.wait });
    }

    // For signup: check if email already exists
    if (purpose === 'signup' && email && User) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists && exists.phoneVerified) {
        return res.status(400).json({ success: false, message: 'Email already registered. Please login instead.' });
      }
    }

    // Generate OTP
    const result = createOTP(phone);
    if (!result.success) {
      return res.status(429).json({ success: false, message: result.message, wait: result.wait });
    }

    const { otp } = result;
    const otpMsg = SMS_TEMPLATES.OTP(otp);

    // Send SMS
    await sendSMS(phone, otpMsg);

    // Optionally send email too
    if (email) {
      await sendOTPEmail(email, otp, 'Aspirant').catch(() => {});
    }

    res.json({
      success  : true,
      message  : `OTP sent to +91-${phone.slice(0,3)}XXXXXXX`,
      expiresIn: parseInt(process.env.OTP_EXPIRE_MINUTES || 5) * 60,
      cooldown : parseInt(process.env.OTP_RESEND_COOLDOWN_SECONDS || 30),
      // Show OTP in dev mode only
      ...(process.env.NODE_ENV === 'development' && { otp, devMode: true })
    });
  } catch (err) {
    console.error('send-otp error:', err);
    res.status(500).json({ success: false, message: 'Failed to send OTP. Try again.' });
  }
});

// ── POST /api/auth/signup ───────────────────────
// Body: { name, email, phone, otp, preferredCategories }
router.post('/signup', async (req, res) => {
  try {
    const { name, email, phone, otp, preferredCategories } = req.body;

    if (!name?.trim() || !email || !phone || !otp) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid phone number.' });
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    // Verify OTP
    const otpResult = verifyOTP(phone, otp);
    if (!otpResult.success) {
      return res.status(400).json({ success: false, message: otpResult.message });
    }

    if (User) {
      // Check duplicate email
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists && exists.phoneVerified) {
        return res.status(400).json({ success: false, message: 'Email already registered.' });
      }

      let user = exists || new User({});
      user.name                = name.trim();
      user.email               = email.toLowerCase().trim();
      user.phone               = phone;
      user.phoneVerified       = true;
      user.preferredCategories = preferredCategories || ['upsc', 'ssc', 'banking'];
      user.lastLogin           = new Date();
      await user.save({ validateBeforeSave: false });

      const token = signToken(user._id);

      // Send welcome SMS
      await sendSMS(phone, SMS_TEMPLATES.WELCOME(name.trim().split(' ')[0]));

      return res.status(201).json({
        success: true,
        message: `Welcome to GovTrack, ${name.trim().split(' ')[0]}!`,
        token,
        user: user.getPublicProfile()
      });
    }

    // No DB – return in-memory user (localStorage handles persistence)
    const token = signToken(Date.now().toString());
    await sendSMS(phone, SMS_TEMPLATES.WELCOME(name.trim().split(' ')[0]));

    res.status(201).json({
      success: true,
      message: `Welcome to GovTrack, ${name.trim().split(' ')[0]}!`,
      token,
      user: { name: name.trim(), email: email.toLowerCase(), phone, preferredCategories: preferredCategories || ['upsc','ssc','banking'], emailVerified: false, savedJobs: [], appliedJobs: [], notifications: { email: true, sms: false } }
    });
  } catch (err) {
    console.error('signup error:', err);
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Email already registered.' });
    res.status(500).json({ success: false, message: 'Signup failed. Please try again.' });
  }
});

// ── POST /api/auth/login ────────────────────────
// Body: { email, phone, otp }
router.post('/login', async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    if (!email || !phone || !otp) {
      return res.status(400).json({ success: false, message: 'Email, phone and OTP required.' });
    }

    // Verify OTP
    const otpResult = verifyOTP(phone, otp);
    if (!otpResult.success) {
      return res.status(400).json({ success: false, message: otpResult.message });
    }

    if (User) {
      let user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        // Auto-create if not exists (flexible login)
        user = await User.create({
          name: email.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),
          email: email.toLowerCase(),
          phone,
          phoneVerified: true,
          lastLogin: new Date()
        });
      } else {
        user.lastLogin     = new Date();
        user.phoneVerified = true;
        await user.save({ validateBeforeSave: false });
      }
      const token = signToken(user._id);
      return res.json({ success: true, message: `Welcome back, ${user.name.split(' ')[0]}!`, token, user: user.getPublicProfile() });
    }

    // No DB fallback
    const token = signToken(Date.now().toString());
    const name = email.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
    res.json({
      success: true,
      message: `Welcome back, ${name.split(' ')[0]}!`,
      token,
      user: { name, email: email.toLowerCase(), phone, preferredCategories: ['upsc','ssc','banking'], emailVerified: false, savedJobs: [], appliedJobs: [], notifications: { email: true, sms: false } }
    });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
});

// ── GET /api/auth/me (protected) ───────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = User ? await User.findById(req.user.id) : req.user;
    res.json({ success: true, user: user.getPublicProfile ? user.getPublicProfile() : user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get profile.' });
  }
});

// ── POST /api/auth/verify-email (protected) ────
router.post('/verify-email', protect, async (req, res) => {
  try {
    if (User) {
      await User.findByIdAndUpdate(req.user.id, { emailVerified: true });
    }
    res.json({ success: true, message: 'Email verified successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
});

module.exports = router;
