// ═══════════════════════════════════════════════════
// routes/jobs.js
// ═══════════════════════════════════════════════════
const express = require('express');
const router  = express.Router();
const STATIC_JOBS = require('../config/jobsData');

let Job;
try { Job = require('../models/Job'); } catch(_) {}

const getJobs = async (filter = {}, sort = { createdAt: -1 }, limit = 50) => {
  if (Job) {
    try {
      const jobs = await Job.find({ isActive: true, ...filter }).sort(sort).limit(limit);
      if (jobs.length > 0) return jobs;
    } catch (_) {}
  }
  return STATIC_JOBS;
};

// ── GET /api/jobs ───────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { cat, status, qual, loc, sort, search } = req.query;
    let jobs = await getJobs();

    if (cat)    jobs = jobs.filter(j => j.cat === cat || j.type === cat);
    if (status) jobs = jobs.filter(j => j.status === status);
    if (qual)   jobs = jobs.filter(j => j.qual === qual);
    if (loc)    jobs = jobs.filter(j => (j.loc || '').toLowerCase().includes(loc.toLowerCase()));
    if (search) {
      const s = search.toLowerCase();
      jobs = jobs.filter(j => j.title.toLowerCase().includes(s) || j.org.toLowerCase().includes(s) || (j.tags || []).join(' ').toLowerCase().includes(s));
    }

    if (sort === 'deadline')  jobs.sort((a,b) => new Date(a.lastDate) - new Date(b.lastDate));
    if (sort === 'vacancies') jobs.sort((a,b) => b.vac - a.vac);
    if (sort === 'views')     jobs.sort((a,b) => b.views - a.views);

    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.json({ success: true, count: STATIC_JOBS.length, jobs: STATIC_JOBS });
  }
});

// ── GET /api/jobs/trending ──────────────────────
router.get('/trending', async (req, res) => {
  try {
    const jobs = await getJobs({}, { views: -1 }, 6);
    res.json({ success: true, jobs: jobs.sort((a,b) => b.views - a.views).slice(0, 6) });
  } catch (err) {
    res.json({ success: true, jobs: STATIC_JOBS.sort((a,b) => b.views - a.views).slice(0, 6) });
  }
});

// ── GET /api/jobs/stats ─────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const jobs = await getJobs();
    res.json({
      success: true,
      stats: {
        total    : jobs.length,
        upcoming : jobs.filter(j => j.status === 'upcoming').length,
        closing  : jobs.filter(j => j.status === 'closing').length,
        today    : jobs.filter(j => j.status === 'today').length,
      }
    });
  } catch (err) {
    res.json({ success: true, stats: { total: STATIC_JOBS.length } });
  }
});

// ── GET /api/jobs/:id ───────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Job) {
      const job = await Job.findOneAndUpdate({ jobId: id }, { $inc: { views: 1 } }, { new: true });
      if (job) return res.json({ success: true, job });
    }
    const job = STATIC_JOBS.find(j => j.id === id || j.jobId === id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    job.views = (job.views || 0) + 1;
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get job.' });
  }
});

module.exports = router;
