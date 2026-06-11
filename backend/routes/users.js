// ═══════════════════════════════════════════════════
// routes/users.js  – saved jobs, applied, preferences
// ═══════════════════════════════════════════════════
const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');

let User;
try { User = require('../models/User'); } catch(_) {}

// ── GET /api/users/me ───────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = User ? await User.findById(req.user.id) : req.user;
    const profile = user.getPublicProfile ? user.getPublicProfile() : user;
    res.json({ success: true, user: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get profile.' });
  }
});

// ── PATCH /api/users/preferences ───────────────
router.patch('/preferences', protect, async (req, res) => {
  try {
    const { preferredCategories, notifications } = req.body;
    if (User) {
      const update = {};
      if (preferredCategories) update.preferredCategories = preferredCategories;
      if (notifications)       update.notifications       = notifications;
      const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
      return res.json({ success: true, message: 'Preferences updated.', user: user.getPublicProfile() });
    }
    res.json({ success: true, message: 'Preferences saved.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update preferences.' });
  }
});

// ── POST /api/users/save-job/:jobId ────────────
router.post('/save-job/:jobId', protect, async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (User) {
      const user = await User.findById(req.user.id);
      const idx  = user.savedJobs.indexOf(jobId);
      let action;
      if (idx > -1) { user.savedJobs.splice(idx, 1); action = 'removed'; }
      else          { user.savedJobs.push(jobId);     action = 'saved';   }
      await user.save({ validateBeforeSave: false });
      return res.json({ success: true, action, savedJobs: user.savedJobs });
    }
    res.json({ success: true, message: 'Job saved (localStorage).' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save job.' });
  }
});

// ── POST /api/users/apply-job/:jobId ───────────
router.post('/apply-job/:jobId', protect, async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (User) {
      const user    = await User.findById(req.user.id);
      const already = user.appliedJobs.find(a => a.jobId === jobId);
      let action;
      if (already) { user.appliedJobs = user.appliedJobs.filter(a => a.jobId !== jobId); action = 'removed'; }
      else         { user.appliedJobs.push({ jobId, appliedAt: new Date() });             action = 'marked';  }
      await user.save({ validateBeforeSave: false });
      return res.json({ success: true, action, appliedJobs: user.appliedJobs });
    }
    res.json({ success: true, message: 'Applied job marked.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to mark job.' });
  }
});

// ── POST /api/users/viewed/:jobId ──────────────
router.post('/viewed/:jobId', protect, async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (User) {
      const user = await User.findById(req.user.id);
      user.recentlyViewed = user.recentlyViewed.filter(id => id !== jobId);
      user.recentlyViewed.unshift(jobId);
      if (user.recentlyViewed.length > 10) user.recentlyViewed.pop();
      await user.save({ validateBeforeSave: false });
    }
    res.json({ success: true });
  } catch (err) {
    res.json({ success: true });
  }
});

// ── POST /api/users/verify-email ───────────────
router.post('/verify-email', protect, async (req, res) => {
  try {
    if (User) await User.findByIdAndUpdate(req.user.id, { emailVerified: true });
    res.json({ success: true, message: 'Email verified!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
});

module.exports = router;
