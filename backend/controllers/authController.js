// ═══════════════════════════════════════════════
// controllers/authController.js
// Handles: send-otp, verify-otp, signup, login, logout
// ═══════════════════════════════════════════════
const User      = require('../models/User');
const { signToken } = require('../middleware/auth');
const { sendOTPEmail } = require('../config/mailer');

// ── Helper: send token response ───────────────
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: user.getPublicProfile()
  });
};

// ══════════════════════════════════════════
// POST /api/auth/send-otp
// Body: { phone, purpose: 'login'|'signup' }
// ══════════════════════════════════════════
exports.sendOTP = async (req, res) => {
  try {
    const { phone, email, purpose = 'login' } = req.body;

    if (!phone || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Valid 10-digit phone number required.' });
    }

    // For signup, check if email already exists
    if (purpose === 'signup' && email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists. Please login.' });
      }
    }

    // Find or create a temporary user holder
    let user = await User.findOne({ phone });
    if (!user) {
      // Temporary user just to store OTP
      user = new User({ phone, name: 'Pending', email: email || `${phone}@temp.govtrack` });
    }

    const otp = user.generateOTP(purpose);
    await user.save({ validateBeforeSave: false });

    // Send OTP via email if provided, else just console log (SMS not implemented)
    if (email) {
      await sendOTPEmail(email, otp, 'Aspirant');
    } else {
      // In real app: integrate Twilio / MSG91 here for SMS
      console.log(`📱 [SMS OTP] Phone: ${phone} | OTP: ${otp}`);
    }

    res.json({
      success: true,
      message: `OTP sent to ${email ? 'email' : 'mobile'}.`,
      // Only expose OTP in development for testing
      ...(process.env.NODE_ENV === 'development' && { otp, devNote: 'OTP visible only in development mode' })
    });
  } catch (err) {
    console.error('sendOTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' });
  }
};

// ══════════════════════════════════════════
// POST /api/auth/signup
// Body: { name, email, phone, otp, preferredCategories }
// ══════════════════════════════════════════
exports.signup = async (req, res) => {
  try {
    const { name, email, phone, otp, preferredCategories } = req.body;

    // Validate inputs
    if (!name || !email || !phone || !otp) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid phone number.' });
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    // Check duplicate email
    const emailExists = await User.findOne({ email: email.toLowerCase() }).select('+otp');
    if (emailExists && emailExists.phoneVerified) {
      return res.status(400).json({ success: false, message: 'Email already registered. Please login.' });
    }

    // Find temporary user by phone
    let user = await User.findOne({ phone }).select('+otp');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Please request OTP first.' });
    }

    // Verify OTP
    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
    }

    // Complete registration
    user.name               = name.trim();
    user.email              = email.toLowerCase().trim();
    user.phoneVerified      = true;
    user.preferredCategories = preferredCategories || ['upsc', 'ssc', 'banking'];
    user.lastLogin          = new Date();
    user.clearOTP();

    await user.save();

    sendTokenResponse(user, 201, res, `Welcome to GovTrack, ${name.split(' ')[0]}!`);
  } catch (err) {
    console.error('signup error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }
    res.status(500).json({ success: false, message: 'Signup failed. Please try again.' });
  }
};

// ══════════════════════════════════════════
// POST /api/auth/login
// Body: { email, phone, otp }
// ══════════════════════════════════════════
exports.login = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    if (!email || !phone || !otp) {
      return res.status(400).json({ success: false, message: 'Email, phone and OTP are required.' });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() }).select('+otp');
    if (!user) {
      return res.status(400).json({ success: false, message: 'No account found with this email. Please signup.' });
    }

    // Verify OTP
    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP. Please request a new one.' });
    }

    user.lastLogin     = new Date();
    user.phoneVerified = true;
    user.clearOTP();
    await user.save({ validateBeforeSave: false });

    sendTokenResponse(user, 200, res, `Welcome back, ${user.name.split(' ')[0]}!`);
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// ══════════════════════════════════════════
// POST /api/auth/verify-email
// ══════════════════════════════════════════
exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.emailVerified = true;
    await user.save();
    res.json({ success: true, message: 'Email verified successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
};

// ══════════════════════════════════════════
// GET /api/auth/me
// ══════════════════════════════════════════
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user: user.getPublicProfile() });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get profile.' });
  }
};
