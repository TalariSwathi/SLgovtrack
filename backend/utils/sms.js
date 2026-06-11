// ═══════════════════════════════════════════════════
// utils/sms.js  –  SMS Sender (Twilio + Fast2SMS)
// ═══════════════════════════════════════════════════
const axios = require('axios');

// ── TWILIO sender ────────────────────────────────
const sendViaTwilio = async (phone, message) => {
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  const to = phone.startsWith('+') ? phone : '+91' + phone;
  await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to
  });
};

// ── FAST2SMS sender ──────────────────────────────
const sendViaFast2SMS = async (phone, message) => {
  await axios.post(
    'https://www.fast2sms.com/dev/bulkV2',
    { message, language: 'english', route: 'q', numbers: phone },
    { headers: { authorization: process.env.FAST2SMS_API_KEY } }
  );
};

// ── MAIN sendSMS function ────────────────────────
const sendSMS = async (phone, message) => {
  const provider = (process.env.SMS_PROVIDER || 'twilio').toLowerCase();

  // Dev mode – just log it
  if (process.env.NODE_ENV === 'development') {
    console.log('\n📱 ─────────────────────────────────────');
    console.log(`   SMS To   : ${phone}`);
    console.log(`   Message  : ${message}`);
    console.log('   Provider : DEV MODE (not actually sent)');
    console.log('─────────────────────────────────────\n');
    return { success: true, dev: true };
  }

  try {
    if (provider === 'twilio')    await sendViaTwilio(phone, message);
    if (provider === 'fast2sms')  await sendViaFast2SMS(phone, message);
    console.log(`✅ SMS sent to ${phone}`);
    return { success: true };
  } catch (err) {
    console.error(`❌ SMS failed to ${phone}:`, err.message);
    return { success: false, error: err.message };
  }
};

// ── PRE-BUILT MESSAGE TEMPLATES ──────────────────
const SMS_TEMPLATES = {
  OTP: (otp) =>
    `${otp} is your GovTrack OTP. Valid for 5 minutes. Do not share. -SLGovTrack`,

  NEW_JOB: (title, org) =>
    `New Job Alert! ${org} has released ${title}. Apply now on GovTrack. -SLGovTrack`,

  DEADLINE_SOON: (title, daysLeft) =>
    `Reminder: "${title}" application closes in ${daysLeft} day(s). Apply on GovTrack now! -SLGovTrack`,

  LAST_DATE_TODAY: (title) =>
    `URGENT: Today is the LAST DATE to apply for ${title}. Don't miss it! Visit GovTrack -SLGovTrack`,

  EXAM_TODAY: (title) =>
    `Today is your ${title} exam. Best of luck! Report on time with all documents. -SLGovTrack`,

  WELCOME: (name) =>
    `Welcome to GovTrack, ${name}! You'll now receive job alerts & deadline reminders. -SLGovTrack`,
};

module.exports = { sendSMS, SMS_TEMPLATES };
