// ═══════════════════════════════════════════════════
// routes/alerts.js  – email/SMS alert subscriptions
// ═══════════════════════════════════════════════════
const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');
const { sendSMS, SMS_TEMPLATES } = require('../utils/sms');
const { runDailyAlerts } = require('../cron/scheduler');

let Alert, User;
try { Alert = require('../models/Alert'); } catch(_) {}
try { User  = require('../models/User');  } catch(_) {}

// ── POST /api/alerts/subscribe ─────────────────
router.post('/subscribe', async (req, res) => {
  try {
    const { email, phone, categories, qual } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

    if (Alert) {
      let alert = await Alert.findOne({ email: email.toLowerCase() });
      if (alert) {
        alert.categories = categories || alert.categories;
        alert.qual       = qual       || alert.qual;
        alert.phone      = phone      || alert.phone;
        alert.isActive   = true;
        await alert.save();
      } else {
        alert = await Alert.create({ email: email.toLowerCase(), phone, categories: categories || [], qual: qual || 'any' });
      }
    }

    // Send confirmation SMS if phone provided
    if (phone && /^\d{10}$/.test(phone)) {
      await sendSMS(phone, `You have subscribed to GovTrack job alerts! You will receive SMS for new jobs and deadlines. -SLGovTrack`);
    }

    res.json({ success: true, message: 'Alert subscription saved! You will receive job alerts.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to subscribe.' });
  }
});

// ── POST /api/alerts/unsubscribe ───────────────
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;
    if (Alert) await Alert.findOneAndUpdate({ email: email?.toLowerCase() }, { isActive: false });
    res.json({ success: true, message: 'Unsubscribed from alerts.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to unsubscribe.' });
  }
});

// ── POST /api/alerts/test-sms (admin/dev) ──────
router.post('/test-sms', async (req, res) => {
  try {
    const { phone, type = 'otp' } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone required.' });
    let msg;
    if (type === 'otp')      msg = SMS_TEMPLATES.OTP('123456');
    if (type === 'new_job')  msg = SMS_TEMPLATES.NEW_JOB('SSC CGL 2025', 'Staff Selection Commission');
    if (type === 'deadline') msg = SMS_TEMPLATES.DEADLINE_SOON('UPSC CSE 2025', 1);
    if (type === 'today')    msg = SMS_TEMPLATES.LAST_DATE_TODAY('SSC CGL 2025');
    if (type === 'exam')     msg = SMS_TEMPLATES.EXAM_TODAY('UPSC Prelims 2025');
    if (type === 'welcome')  msg = SMS_TEMPLATES.WELCOME('Aspirant');
    if (!msg) return res.status(400).json({ success: false, message: 'Unknown type.' });
    const result = await sendSMS(phone, msg);
    res.json({ success: true, result, message: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/alerts/run-scheduler (dev trigger) ─
router.post('/run-scheduler', async (req, res) => {
  try {
    await runDailyAlerts();
    res.json({ success: true, message: 'Scheduler ran successfully. Check server logs.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
