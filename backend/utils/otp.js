// ═══════════════════════════════════════════════════
// utils/otp.js  –  OTP Generator + Rate Limiter Store
// ═══════════════════════════════════════════════════

// In-memory OTP store (replace with Redis in production)
// Structure: { phone: { otp, expiresAt, retries, lastSentAt } }
const otpStore = new Map();

const OTP_LENGTH         = parseInt(process.env.OTP_LENGTH)           || 6;
const OTP_EXPIRE_MS      = (parseInt(process.env.OTP_EXPIRE_MINUTES)  || 5) * 60 * 1000;
const MAX_RETRIES        = parseInt(process.env.OTP_MAX_RETRIES)       || 3;
const RESEND_COOLDOWN_MS = (parseInt(process.env.OTP_RESEND_COOLDOWN_SECONDS) || 30) * 1000;

// ── Generate random OTP ──────────────────────────
const generateOTP = () => {
  const min = Math.pow(10, OTP_LENGTH - 1);
  const max = Math.pow(10, OTP_LENGTH) - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
};

// ── Create & store OTP ───────────────────────────
const createOTP = (phone) => {
  const existing = otpStore.get(phone);
  const now = Date.now();

  // Enforce resend cooldown
  if (existing && (now - existing.lastSentAt) < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    return { success: false, message: `Please wait ${wait}s before requesting a new OTP.`, wait };
  }

  const otp = generateOTP();
  otpStore.set(phone, {
    otp,
    expiresAt  : now + OTP_EXPIRE_MS,
    retries    : 0,
    lastSentAt : now
  });

  // Auto-clean after expiry
  setTimeout(() => {
    const entry = otpStore.get(phone);
    if (entry && entry.otp === otp) otpStore.delete(phone);
  }, OTP_EXPIRE_MS + 5000);

  return { success: true, otp };
};

// ── Verify OTP ───────────────────────────────────
const verifyOTP = (phone, inputOtp) => {
  const entry = otpStore.get(phone);

  if (!entry)                     return { success: false, message: 'No OTP requested for this number. Please request again.' };
  if (Date.now() > entry.expiresAt) { otpStore.delete(phone); return { success: false, message: 'OTP expired. Please request a new one.' }; }
  if (entry.retries >= MAX_RETRIES) { otpStore.delete(phone); return { success: false, message: 'Too many failed attempts. Please request a new OTP.' }; }

  if (entry.otp !== String(inputOtp)) {
    entry.retries++;
    otpStore.set(phone, entry);
    const left = MAX_RETRIES - entry.retries;
    return { success: false, message: `Incorrect OTP. ${left} attempt(s) remaining.` };
  }

  // Valid – clear OTP
  otpStore.delete(phone);
  return { success: true };
};

// ── Get resend info ───────────────────────────────
const getResendInfo = (phone) => {
  const entry = otpStore.get(phone);
  if (!entry) return { canResend: true, wait: 0 };
  const elapsed = Date.now() - entry.lastSentAt;
  if (elapsed >= RESEND_COOLDOWN_MS) return { canResend: true, wait: 0 };
  return { canResend: false, wait: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000) };
};

module.exports = { createOTP, verifyOTP, getResendInfo };
