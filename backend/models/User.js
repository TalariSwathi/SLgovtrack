// ═══════════════════════════════════════════════
// models/User.js – Mongoose User Schema
// ═══════════════════════════════════════════════
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [60, 'Name cannot exceed 60 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email format']
  },
  phone: {
    type: String,
    required: [true, 'Mobile number is required'],
    match: [/^\d{10}$/, 'Phone must be 10 digits']
  },
  password: {
    type: String,
    select: false  // never return password in queries
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  preferredCategories: {
    type: [String],
    default: ['upsc', 'ssc', 'banking'],
    enum: ['upsc','ssc','banking','railways','defence','state','central','healthcare','teaching','psu','judiciary','accounts']
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms:   { type: Boolean, default: false }
  },
  savedJobs: [{
    type: Number,     // job id (from our jobs data)
    ref: 'Job'
  }],
  appliedJobs: [{
    jobId: { type: Number },
    appliedAt: { type: Date, default: Date.now }
  }],
  recentlyViewed: [{
    type: Number,
    default: []
  }],
  otp: {
    code      : String,
    expiresAt : Date,
    purpose   : { type: String, enum: ['login', 'signup', 'verify-email'] }
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// ── INDEXES ────────────────────────────────────
UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1 });

// ── HASH PASSWORD BEFORE SAVE ──────────────────
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── COMPARE PASSWORD METHOD ────────────────────
UserSchema.methods.comparePassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

// ── GENERATE OTP ───────────────────────────────
UserSchema.methods.generateOTP = function(purpose = 'login') {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code      : otp,
    expiresAt : new Date(Date.now() + (parseInt(process.env.OTP_EXPIRE_MINUTES) || 10) * 60 * 1000),
    purpose
  };
  return otp;
};

// ── VERIFY OTP ─────────────────────────────────
UserSchema.methods.verifyOTP = function(code) {
  if (!this.otp || !this.otp.code) return false;
  if (this.otp.expiresAt < new Date()) return false;
  return this.otp.code === code;
};

// ── CLEAR OTP ──────────────────────────────────
UserSchema.methods.clearOTP = function() {
  this.otp = undefined;
};

// ── SAFE PROFILE (no password/otp) ────────────
UserSchema.methods.getPublicProfile = function() {
  return {
    id                  : this._id,
    name                : this.name,
    email               : this.email,
    phone               : this.phone,
    emailVerified       : this.emailVerified,
    phoneVerified       : this.phoneVerified,
    preferredCategories : this.preferredCategories,
    notifications       : this.notifications,
    savedJobs           : this.savedJobs,
    appliedJobs         : this.appliedJobs,
    recentlyViewed      : this.recentlyViewed,
    role                : this.role,
    createdAt           : this.createdAt,
    lastLogin           : this.lastLogin
  };
};

module.exports = mongoose.model('User', UserSchema);
