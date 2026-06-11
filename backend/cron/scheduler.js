// ═══════════════════════════════════════════════════
// cron/scheduler.js  –  Daily automated SMS alerts
// ═══════════════════════════════════════════════════
const cron = require('node-cron');
const { sendSMS, SMS_TEMPLATES } = require('../utils/sms');
const { sendDeadlineAlert } = require('../config/mailer');

// Job data (static + DB)
const STATIC_JOBS = require('../config/jobsData');

let User, Job;
try {
  User = require('../models/User');
  Job  = require('../models/Job');
} catch (_) {}

// ── Helper: days between today and a date ────────
const daysUntil = (dateStr) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(dateStr); target.setHours(0,0,0,0);
  return Math.round((target - today) / 86400000);
};

// ── Helper: get all jobs (DB first, then static) ─
const getAllJobs = async () => {
  try {
    if (Job) {
      const dbJobs = await Job.find({ isActive: true });
      if (dbJobs.length > 0) return dbJobs;
    }
  } catch (_) {}
  return STATIC_JOBS;
};

// ── Helper: get all users with SMS enabled ───────
const getSMSUsers = async () => {
  try {
    if (User) {
      return await User.find({ 'notifications.sms': true, isActive: true, phoneVerified: true });
    }
  } catch (_) {}
  return [];
};

// ── Helper: get all users with email enabled ─────
const getEmailUsers = async () => {
  try {
    if (User) {
      return await User.find({ 'notifications.email': true, isActive: true, emailVerified: true });
    }
  } catch (_) {}
  return [];
};

// ── Match job to user preferences ────────────────
const jobMatchesUser = (job, user) => {
  if (!user.preferredCategories || user.preferredCategories.length === 0) return true;
  return user.preferredCategories.includes(job.cat) || user.preferredCategories.includes(job.type);
};

// ════════════════════════════════════════════════
// DAILY ALERT RUNNER
// ════════════════════════════════════════════════
const runDailyAlerts = async () => {
  console.log('\n⏰ ─────────────────────────────────────────');
  console.log('   GovTrack Scheduler: Running daily alerts');
  console.log('   Time:', new Date().toLocaleString('en-IN'));
  console.log('─────────────────────────────────────────\n');

  const jobs  = await getAllJobs();
  const smsUsers   = await getSMSUsers();
  const emailUsers = await getEmailUsers();

  let smsSent = 0, emailSent = 0;

  for (const job of jobs) {
    const lastDate  = job.lastDate  || job.dates?.['Last Date'];
    const examDate  = job.examDate  || job.dates?.['Prelims'] || job.dates?.['Exam Date'];
    const daysToLastDate = lastDate  ? daysUntil(lastDate) : null;
    const daysToExam     = examDate  ? daysUntil(examDate) : null;
    const title = job.title;
    const org   = job.org;

    // ── 1. LAST DATE TODAY ──────────────────────
    if (daysToLastDate === 0) {
      console.log(`🔴 LAST DATE TODAY: ${title}`);
      for (const user of smsUsers) {
        if (!jobMatchesUser(job, user)) continue;
        const res = await sendSMS(user.phone, SMS_TEMPLATES.LAST_DATE_TODAY(title));
        if (res.success) smsSent++;
      }
    }

    // ── 2. DEADLINE IN 1 DAY ────────────────────
    if (daysToLastDate === 1) {
      console.log(`🟡 1 DAY LEFT: ${title}`);
      for (const user of smsUsers) {
        if (!jobMatchesUser(job, user)) continue;
        const res = await sendSMS(user.phone, SMS_TEMPLATES.DEADLINE_SOON(title, 1));
        if (res.success) smsSent++;
      }
      // Email alert for 1-day deadline
      const urgentJobs = [{ title, org, lastDate: lastDate ? new Date(lastDate).toLocaleDateString('en-IN') : 'Check site' }];
      for (const user of emailUsers) {
        if (!jobMatchesUser(job, user)) continue;
        await sendDeadlineAlert(user.email, user.name, urgentJobs);
        emailSent++;
      }
    }

    // ── 3. DEADLINE IN 2 DAYS ───────────────────
    if (daysToLastDate === 2) {
      console.log(`🟡 2 DAYS LEFT: ${title}`);
      for (const user of smsUsers) {
        if (!jobMatchesUser(job, user)) continue;
        const res = await sendSMS(user.phone, SMS_TEMPLATES.DEADLINE_SOON(title, 2));
        if (res.success) smsSent++;
      }
    }

    // ── 4. EXAM DAY TODAY ───────────────────────
    if (daysToExam === 0) {
      console.log(`📝 EXAM TODAY: ${title}`);
      for (const user of smsUsers) {
        if (!jobMatchesUser(job, user)) continue;
        const res = await sendSMS(user.phone, SMS_TEMPLATES.EXAM_TODAY(title));
        if (res.success) smsSent++;
      }
    }
  }

  console.log(`\n✅ Scheduler done. SMS sent: ${smsSent} | Emails sent: ${emailSent}\n`);
};

// ════════════════════════════════════════════════
// NEW JOB ALERT (called when admin adds new job)
// ════════════════════════════════════════════════
const sendNewJobAlert = async (job) => {
  console.log(`📢 Sending new job alert for: ${job.title}`);
  const smsUsers = await getSMSUsers();
  let count = 0;
  for (const user of smsUsers) {
    if (!jobMatchesUser(job, user)) continue;
    await sendSMS(user.phone, SMS_TEMPLATES.NEW_JOB(job.title, job.org));
    count++;
  }
  console.log(`📢 New job alerts sent to ${count} users`);
};

// ════════════════════════════════════════════════
// CRON SCHEDULES
// ════════════════════════════════════════════════
const startScheduler = () => {
  // Run every day at 8:00 AM IST
  cron.schedule('0 8 * * *', runDailyAlerts, {
    scheduled: true,
    timezone: 'Asia/Kolkata'
  });

  // Run every day at 6:00 PM IST (evening reminder)
  cron.schedule('0 18 * * *', async () => {
    console.log('🌆 Evening reminder run...');
    await runDailyAlerts();
  }, { scheduled: true, timezone: 'Asia/Kolkata' });

  console.log('✅ Cron scheduler started (8 AM + 6 PM IST daily)');
};

module.exports = { startScheduler, runDailyAlerts, sendNewJobAlert };
