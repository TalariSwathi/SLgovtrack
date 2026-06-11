// ═══════════════════════════════════════════════
// controllers/jobController.js
// Handles: get all jobs, get one, search, filters
// ═══════════════════════════════════════════════
const Job = require('../models/Job');

// ── In-memory job data (seeded from data.js) ──
// Jobs are stored in MongoDB after seeding.
// This fallback is used if DB is empty.
const STATIC_JOBS = require('../config/jobsData');

// ══════════════════════════════════════════
// GET /api/jobs
// Query: ?cat=ssc&status=upcoming&qual=graduate&sort=deadline&page=1&limit=12
// ══════════════════════════════════════════
exports.getJobs = async (req, res) => {
  try {
    const { cat, status, qual, loc, sort, search, page = 1, limit = 20 } = req.query;

    let query = { isActive: true };

    if (cat)    query.cat    = cat;
    if (status) query.status = status;
    if (qual)   query.qual   = qual;
    if (loc)    query.loc    = new RegExp(loc, 'i');

    if (search) {
      query.$or = [
        { title : new RegExp(search, 'i') },
        { org   : new RegExp(search, 'i') },
        { tags  : { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Sorting
    let sortObj = { createdAt: -1 };
    if (sort === 'deadline')  sortObj = { lastDate: 1 };
    if (sort === 'vacancies') sortObj = { vac: -1 };
    if (sort === 'views')     sortObj = { views: -1 };

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    let jobs    = await Job.find(query).sort(sortObj).skip(skip).limit(parseInt(limit));
    const total = await Job.countDocuments(query);

    // If DB is empty, return static data
    if (jobs.length === 0 && total === 0) {
      let staticJobs = [...STATIC_JOBS];
      if (cat)    staticJobs = staticJobs.filter(j => j.cat === cat || j.type === cat);
      if (status) staticJobs = staticJobs.filter(j => j.status === status);
      if (qual)   staticJobs = staticJobs.filter(j => j.qual === qual);
      if (search) {
        const s = search.toLowerCase();
        staticJobs = staticJobs.filter(j => j.title.toLowerCase().includes(s) || j.org.toLowerCase().includes(s));
      }
      if (sort === 'deadline')  staticJobs.sort((a,b) => new Date(a.lastDate) - new Date(b.lastDate));
      if (sort === 'vacancies') staticJobs.sort((a,b) => b.vac - a.vac);
      if (sort === 'views')     staticJobs.sort((a,b) => b.views - a.views);
      return res.json({ success: true, count: staticJobs.length, total: staticJobs.length, jobs: staticJobs, source: 'static' });
    }

    res.json({
      success: true,
      count: jobs.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      jobs
    });
  } catch (err) {
    console.error('getJobs error:', err);
    // Fallback to static data on any error
    res.json({ success: true, count: STATIC_JOBS.length, total: STATIC_JOBS.length, jobs: STATIC_JOBS, source: 'static' });
  }
};

// ══════════════════════════════════════════
// GET /api/jobs/:id
// ══════════════════════════════════════════
exports.getJob = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let job = await Job.findOneAndUpdate(
      { jobId: id },
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!job) {
      // Try static data
      const staticJob = STATIC_JOBS.find(j => j.id === id);
      if (staticJob) return res.json({ success: true, job: staticJob, source: 'static' });
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    res.json({ success: true, job });
  } catch (err) {
    console.error('getJob error:', err);
    res.status(500).json({ success: false, message: 'Failed to get job.' });
  }
};

// ══════════════════════════════════════════
// GET /api/jobs/trending
// ══════════════════════════════════════════
exports.getTrending = async (req, res) => {
  try {
    let jobs = await Job.find({ isActive: true }).sort({ views: -1 }).limit(6);
    if (!jobs.length) {
      jobs = [...STATIC_JOBS].sort((a,b) => b.views - a.views).slice(0, 6);
    }
    res.json({ success: true, jobs });
  } catch (err) {
    res.json({ success: true, jobs: [...STATIC_JOBS].sort((a,b) => b.views - a.views).slice(0, 6) });
  }
};

// ══════════════════════════════════════════
// GET /api/jobs/stats
// ══════════════════════════════════════════
exports.getStats = async (req, res) => {
  try {
    const total    = await Job.countDocuments({ isActive: true });
    const upcoming = await Job.countDocuments({ status: 'upcoming', isActive: true });
    const closing  = await Job.countDocuments({ status: 'closing', isActive: true });
    const cats     = await Job.aggregate([{ $group: { _id: '$cat', count: { $sum: 1 } } }]);

    res.json({
      success: true,
      stats: { total: total || STATIC_JOBS.length, upcoming, closing, byCategory: cats }
    });
  } catch (err) {
    res.json({ success: true, stats: { total: STATIC_JOBS.length, upcoming: STATIC_JOBS.filter(j=>j.status==='upcoming').length, closing: STATIC_JOBS.filter(j=>j.status==='closing').length } });
  }
};
