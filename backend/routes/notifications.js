// ═══════════════════════════════════════════════════
// routes/notifications.js  – notification settings
// ═══════════════════════════════════════════════════
const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');

let User;
try { User = require('../models/User'); } catch(_) {}

// ── GET /api/notifications/settings ────────────
router.get('/settings', protect, async (req, res) => {
  try {
    const user = User ? await User.findById(req.user.id).select('notifications preferredCategories') : req.user;
    res.json({ success: true, settings: { notifications: user.notifications, preferredCategories: user.preferredCategories } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed.' });
  }
});

// ── PATCH /api/notifications/settings ──────────
router.patch('/settings', protect, async (req, res) => {
  try {
    const { emailAlerts, smsAlerts, categories } = req.body;
    if (User) {
      const update = {};
      if (emailAlerts !== undefined) update['notifications.email'] = emailAlerts;
      if (smsAlerts   !== undefined) update['notifications.sms']   = smsAlerts;
      if (categories)                update.preferredCategories     = categories;
      const user = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true });
      return res.json({ success: true, message: 'Settings updated.', notifications: user.notifications });
    }
    res.json({ success: true, message: 'Settings saved.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update settings.' });
  }
});

module.exports = router;
