// ═══════════════════════════════════════════════════
// routes/scraper.js  –  Admin: trigger scraper manually
// ═══════════════════════════════════════════════════
const express = require('express');
const router  = express.Router();

let schedulerModule;
try {
  schedulerModule = require('../cron/scheduler');
} catch (_) {}

// Simple admin key guard (set ADMIN_KEY in .env)
const adminOnly = (req, res, next) => {
  const key = req.headers['x-admin-key'] || req.query.key;
  if (!key || key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ success: false, message: 'Forbidden: invalid admin key' });
  }
  next();
};

// POST /api/scraper/run  –  trigger a manual scrape run
router.post('/run', adminOnly, async (req, res) => {
  if (!schedulerModule) {
    return res.status(500).json({ success: false, message: 'Scheduler not available' });
  }
  res.json({ success: true, message: 'Scraper triggered. Check server logs.' });
  // Run async after response
  setImmediate(async () => {
    await schedulerModule.runScraper();
    await schedulerModule.updateJobStatuses();
  });
});

// GET /api/scraper/status  –  check last scrape time
router.get('/status', adminOnly, (req, res) => {
  res.json({
    success: true,
    scraperPath: require('path').join(__dirname, '..', 'scraper', 'scraper.py'),
    schedulerLoaded: !!schedulerModule,
    serverTime: new Date().toISOString(),
  });
});

module.exports = router;
