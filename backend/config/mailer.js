// ═══════════════════════════════════════════════
// config/mailer.js – Nodemailer Email Config
// ═══════════════════════════════════════════════
const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  return transporter;
}

// ── SEND OTP EMAIL ─────────────────────────────
exports.sendOTPEmail = async (to, otp, name = 'Aspirant') => {
  // In development without real email config, just log
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_USER.includes('@')) {
    console.log(`\n📧 [DEV MODE] OTP for ${to}: ${otp}\n`);
    return true;
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Arial,sans-serif;background:#f4f6f7;padding:30px;">
      <div style="max-width:500px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
        <div style="background:linear-gradient(135deg,#072D47,#0B3C5D);padding:28px 30px;">
          <h1 style="color:#fff;margin:0;font-size:22px;">🏛️ GovTrack</h1>
          <p style="color:rgba(255,255,255,.7);margin:6px 0 0;font-size:13px;">India's #1 Government Job Portal</p>
        </div>
        <div style="padding:32px 30px;">
          <h2 style="color:#0B3C5D;margin:0 0 8px;">Hello, ${name}!</h2>
          <p style="color:#717D7E;font-size:15px;line-height:1.6;">Your One-Time Password (OTP) for GovTrack login is:</p>
          <div style="background:#F4F6F7;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
            <span style="font-size:36px;font-weight:900;color:#0B3C5D;letter-spacing:10px;font-family:monospace;">${otp}</span>
          </div>
          <p style="color:#717D7E;font-size:13px;">This OTP expires in <strong>${process.env.OTP_EXPIRE_MINUTES || 10} minutes</strong>. Do not share it with anyone.</p>
          <hr style="border:none;border-top:1px solid #DDE1E4;margin:24px 0;">
          <p style="color:#aaa;font-size:12px;">If you didn't request this, please ignore this email.<br>
          GovTrack — Empowering India's Aspirants 🇮🇳</p>
        </div>
      </div>
    </body>
    </html>`;

  try {
    await getTransporter().sendMail({
      from   : process.env.EMAIL_FROM || 'GovTrack <noreply@slgovtrack.in>',
      to,
      subject: `${otp} is your GovTrack OTP`,
      html
    });
    return true;
  } catch (err) {
    console.error('Email send error:', err.message);
    // Don't fail the request just because email failed in dev
    console.log(`[FALLBACK] OTP for ${to}: ${otp}`);
    return true;
  }
};

// ── SEND DEADLINE ALERT EMAIL ──────────────────
exports.sendDeadlineAlert = async (to, name, jobs) => {
  const jobList = jobs.map(j =>
    `<tr><td style="padding:10px;border-bottom:1px solid #eee"><strong>${j.title}</strong><br><small style="color:#999">${j.org}</small></td><td style="padding:10px;border-bottom:1px solid #eee;color:#F39C12;font-weight:bold">${j.lastDate}</td></tr>`
  ).join('');

  const html = `
    <html><body style="font-family:Arial,sans-serif;background:#f4f6f7;padding:30px;">
    <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
      <div style="background:linear-gradient(135deg,#072D47,#0B3C5D);padding:24px 28px;">
        <h2 style="color:#fff;margin:0">⏰ Upcoming Deadlines – GovTrack</h2>
      </div>
      <div style="padding:28px">
        <p style="color:#0B3C5D">Hi <strong>${name}</strong>, the following applications are closing soon:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:16px">
          <thead><tr style="background:#F4F6F7"><th style="padding:10px;text-align:left">Job</th><th style="padding:10px;text-align:left">Last Date</th></tr></thead>
          <tbody>${jobList}</tbody>
        </table>
        <p style="margin-top:20px"><a href="http://localhost:5500" style="background:#1ABC9C;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">View on GovTrack →</a></p>
      </div>
    </div></body></html>`;

  try {
    await getTransporter().sendMail({
      from   : process.env.EMAIL_FROM,
      to,
      subject: '⏰ GovTrack: Job Application Deadlines Coming Up!',
      html
    });
    return true;
  } catch (err) {
    console.error('Deadline email error:', err.message);
    return false;
  }
};
