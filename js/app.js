/* ══════════════════════════════════
   GovTrack – app.js
   All application logic
══════════════════════════════════ */

/* STATE */
let saved        = JSON.parse(localStorage.getItem('gt_sv')   || '[]');
let recentViewed = JSON.parse(localStorage.getItem('gt_rv')   || '[]');
let appliedJobs  = JSON.parse(localStorage.getItem('gt_ap')   || '[]');
let currentUser  = JSON.parse(localStorage.getItem('gt_user') || 'null');
let prefs        = JSON.parse(localStorage.getItem('gt_prefs')|| '{"emailAlerts":true,"smsAlerts":false,"cats":["upsc","ssc","banking"],"emailVerified":false}');
let jf = 'all', js = 'latest', curPage = 'home';
let generatedOTP = '', otpTimer = null;
let chatOpen = false;

/* PAGE ROUTING */
function go(p) {
  document.querySelectorAll('.page').forEach(x => x.classList.remove('act'));
  document.querySelectorAll('#navLinks a').forEach(x => x.classList.remove('on'));
  const pg = document.getElementById('pg-' + p);
  if (pg) pg.classList.add('act');
  const nl = document.getElementById('nl-' + p);
  if (nl) nl.classList.add('on');
  curPage = p;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (p === 'jobs')  renderJobs();
  if (p === 'saved') renderSaved();
  if (p === 'cats')  renderCatsPage();
  if (p === 'dash')  renderDash();
  if (p === 'prep')  renderPrep();
  if (p === 'apply') renderApply();
  if (p === 'home')  updateRV();
}
function clsDrw() { document.getElementById('drw').classList.remove('op'); }

/* CARD HTML */
function cardHTML(j, showRank) {
  const isSaved = saved.includes(j.id);
  const rank = [...JOBS].sort((a, b) => b.views - a.views).indexOf(j) + 1;
  const statusLabel = j.status==='upcoming' ? '🟢 Upcoming' : j.status==='closing' ? '🟡 Closing Soon' : j.status==='today' ? '🔴 Last Date Today' : '⚫ Closed';
  const statusClass = j.status==='upcoming' ? 'sup' : j.status==='closing' ? 'scl' : j.status==='today' ? 'std' : 'sxx';
  const qualLabel = j.qual==='graduate' ? 'Graduate' : j.qual==='12th' ? '12th Pass' : j.qual==='engineering' ? 'Engineering' : j.qual==='postgraduate' ? 'Post Grad' : j.qual;
  return '<div class="jc" onclick="openMov(' + j.id + ')">'
    + (showRank ? '<div class="trrank">#' + rank + '</div>' : '')
    + (j.status === 'today' ? '<div class="lastday">🔴 LAST DAY</div>' : '')
    + '<div class="jct"><div class="jico">' + j.icon + '</div>'
    + '<span class="sb ' + statusClass + '">' + statusLabel + '</span></div>'
    + '<div class="jti">' + j.title + '</div>'
    + '<div class="jor">' + j.org + '</div>'
    + '<div class="jmt">'
    + '<span class="jm">👥 ' + j.vac.toLocaleString() + ' posts</span>'
    + '<span class="jm">🎓 ' + qualLabel + '</span>'
    + '<span class="jm">👁 ' + (j.views/1000).toFixed(1) + 'K views</span>'
    + '</div><div class="jft">'
    + '<div class="jdl"><div class="dll">Last Date</div><div class="dlv">' + fmtDate(j.lastDate) + '</div></div>'
    + '<div class="jbs">'
    + '<button class="bk ' + (isSaved ? 'bkd' : '') + '" onclick="toggleSave(event,' + j.id + ')" title="' + (isSaved ? 'Remove' : 'Bookmark') + '">🔖</button>'
    + '<button class="vd" onclick="event.stopPropagation();openMov(' + j.id + ')">View Details</button>'
    + '</div></div></div>';
}

/* HOME INIT */
function initHome() {
  // Hero cards
  var heroHtml = '';
  JOBS.filter(j => j.status !== 'closed').slice(0, 4).forEach(function(j) {
    var bc = (j.status === 'closing' || j.status === 'today') ? 'ccl' : 'cup';
    var bl = j.status === 'upcoming' ? '🟢 Upcoming' : '🟡 Closing';
    heroHtml += '<div class="hcard" onclick="go(\'jobs\')">'
      + '<div class="hci">' + j.icon + '</div><div>'
      + '<div class="hco">' + j.org + '</div>'
      + '<div class="hct">' + j.title + '</div>'
      + '<div class="hcm"><span class="hcb ' + bc + '">' + bl + '</span>'
      + '<span style="font-size:11px;color:rgba(255,255,255,.45)">👥 ' + j.vac.toLocaleString() + '</span></div>'
      + '</div></div>';
  });
  document.getElementById('hCards').innerHTML = heroHtml;

  // Ticker
  var msgs = NOTIFS.map(n => n.txt).concat(NOTIFS.map(n => n.txt));
  document.getElementById('tickT').innerHTML = msgs.map(m => '<span>' + m + '</span>').join('');

  // Featured jobs
  document.getElementById('featGrid').innerHTML = JOBS.filter(j => j.status !== 'closed').slice(0, 6).map(j => cardHTML(j, false)).join('');

  // Trending jobs
  var byV = [...JOBS].sort((a, b) => b.views - a.views).slice(0, 4);
  document.getElementById('trendGrid').innerHTML = byV.map(j => cardHTML(j, true)).join('');

  // Popular categories
  var popHtml = '';
  CATS.slice(0, 8).forEach(function(c) {
    popHtml += '<div class="pcc" onclick="go(\'cats\');catFilter(\'' + c.filter + '\')">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">'
      + '<span style="font-size:26px">' + c.ico + '</span>'
      + '<span style="background:var(--bg);border:1px solid var(--border);border-radius:100px;font-size:10.5px;font-weight:700;padding:2px 9px;color:var(--muted)">' + c.cnt + ' Jobs</span>'
      + '</div><div class="pccn">' + c.name + '</div><div class="pccs">Active listings</div>'
      + '<div class="pccbar"><div class="pccfill" style="width:' + c.pct + '%"></div></div></div>';
  });
  document.getElementById('popCat').innerHTML = popHtml;

  // Category grid preview
  var catHtml = '';
  CATS.slice(0, 8).forEach(function(c) {
    catHtml += '<div class="ccat" onclick="go(\'cats\');catFilter(\'' + c.filter + '\')">'
      + '<span class="cci">' + c.ico + '</span>'
      + '<div class="ccn">' + c.name + '</div>'
      + '<div class="ccc">' + c.cnt + ' Jobs</div>'
      + '<div class="ccbar"></div></div>';
  });
  document.getElementById('catPrev').innerHTML = catHtml;

  // Prepare teasers
  document.getElementById('prepTeaser').innerHTML = TIPS.slice(0, 3).map(t =>
    '<div class="jc" style="cursor:default"><div style="font-size:30px;margin-bottom:11px">' + t.icon + '</div>'
    + '<div class="jti">' + t.title + '</div>'
    + '<div class="jor" style="font-size:12.5px;line-height:1.65;margin-bottom:0">' + t.desc + '</div></div>'
  ).join('');

  // Notifications dropdown
  document.getElementById('ndbody').innerHTML = NOTIFS.map(n =>
    '<div class="ndi"><div class="ndot ' + (n.t === 'urgent' ? 'nu' : n.t === 'new' ? 'nn' : 'ni') + '"></div>'
    + '<div><div class="ndt">' + n.txt + '</div><div class="nds">' + n.time + '</div></div></div>'
  ).join('');

  updateRV();
}

function updateRV() {
  var sec  = document.getElementById('rvSec');
  var list = document.getElementById('rvList');
  if (!currentUser || recentViewed.length === 0) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  var jobs = recentViewed.map(id => JOBS.find(j => j.id === id)).filter(Boolean).slice(0, 5);
  list.innerHTML = jobs.map(j =>
    '<div class="rvitem" onclick="openMov(' + j.id + ')">'
    + '<div class="rvi">' + j.icon + '</div>'
    + '<div><div class="rvt">' + j.title + '</div><div class="rvo">' + j.org + ' - ' + j.vac.toLocaleString() + ' posts</div></div>'
    + '<div class="rvd">' + fmtDate(j.lastDate) + '</div></div>'
  ).join('');
}

function clearRV() {
  recentViewed = [];
  localStorage.setItem('gt_rv', JSON.stringify(recentViewed));
  updateRV();
}

/* JOBS */
function renderJobs() {
  var grid = document.getElementById('jobsGrid'); if (!grid) return;
  var jobs = [...JOBS];
  var s = (document.getElementById('jSrch')  || {}).value || '';
  var q = (document.getElementById('jQual')  || {}).value || '';
  var l = (document.getElementById('jLoc')   || {}).value || '';
  if (s) jobs = jobs.filter(j => j.title.toLowerCase().includes(s.toLowerCase()) || j.org.toLowerCase().includes(s.toLowerCase()) || j.tags.join(' ').toLowerCase().includes(s.toLowerCase()));
  if (q) jobs = jobs.filter(j => j.qual === q);
  if (l) jobs = jobs.filter(j => j.loc.toLowerCase().includes(l.toLowerCase()));
  if (jf !== 'all') jobs = jobs.filter(j => j.status === jf || j.cat === jf || j.type === jf);
  if (js === 'deadline') jobs.sort((a, b) => new Date(a.lastDate) - new Date(b.lastDate));
  else if (js === 'vacancies') jobs.sort((a, b) => b.vac - a.vac);
  grid.innerHTML = jobs.length ? jobs.map(j => cardHTML(j, false)).join('') : '<div class="empty"><div class="ei">🔍</div><p>No jobs match your filters. Try broadening your search.</p></div>';
}

function jFilter(f, btn) {
  jf = f;
  document.querySelectorAll('.fb .fc').forEach(x => x.classList.remove('on'));
  if (btn) btn.classList.add('on');
  renderJobs();
}
function jSort(v) { js = v; renderJobs(); }

/* SAVED */
function toggleSave(e, id) {
  e.stopPropagation();
  if (!currentUser) { toast('Please login to save jobs', 'e'); openAuth('login'); return; }
  var i = saved.indexOf(id);
  if (i > -1) saved.splice(i, 1); else { saved.push(id); toast('Job bookmarked! 🔖', 'g'); }
  localStorage.setItem('gt_sv', JSON.stringify(saved));
  renderJobs(); renderSaved(); initHome();
  if (curPage === 'dash') renderDash();
}

function renderSaved() {
  var grid = document.getElementById('savedGrid'); if (!grid) return;
  var jobs = JOBS.filter(j => saved.includes(j.id));
  grid.innerHTML = jobs.length
    ? '<div class="cgrid">' + jobs.map(j => cardHTML(j, false)).join('') + '</div>'
    : '<div class="empty"><div class="ei">🔖</div><p>No saved jobs yet. Click 🔖 on any job to bookmark it here.</p></div>';
}

function clearSaved() {
  saved = [];
  localStorage.setItem('gt_sv', JSON.stringify(saved));
  renderSaved(); initHome();
}

/* CATEGORIES */
function renderCatsPage() {
  document.getElementById('catFull').innerHTML = CATS.map(c =>
    '<div class="ccat" onclick="catFilter(\'' + c.filter + '\')">'
    + '<span class="cci">' + c.ico + '</span>'
    + '<div class="ccn">' + c.name + '</div>'
    + '<div class="ccc">' + c.cnt + ' Jobs</div>'
    + '<div class="ccbar"></div></div>'
  ).join('');
  catFilter('central');
}

function catFilter(f) {
  var jobs = JOBS.filter(j => j.cat === f || j.type === f);
  var cat  = CATS.find(c => c.filter === f) || { name: f };
  document.getElementById('catJobHd').textContent  = cat.name + ' Jobs';
  document.getElementById('catJobSub').textContent = jobs.length + ' open positions';
  document.getElementById('catJobsGrid').innerHTML  = jobs.length ? jobs.map(j => cardHTML(j, false)).join('') : '<div class="empty"><div class="ei">🔍</div><p>No jobs in this category right now.</p></div>';
}

/* JOB DETAIL MODAL */
function openMov(id) {
  var j = JOBS.find(x => x.id === id); if (!j) return;
  j.views++;
  if (currentUser) {
    recentViewed = recentViewed.filter(x => x !== id);
    recentViewed.unshift(id);
    if (recentViewed.length > 10) recentViewed.pop();
    localStorage.setItem('gt_rv', JSON.stringify(recentViewed));
  }
  var statusLabel = j.status==='upcoming' ? '🟢 Upcoming' : j.status==='closing' ? '🟡 Closing Soon' : j.status==='today' ? '🔴 Last Date Today' : '⚫ Closed';
  var statusClass = j.status==='upcoming' ? 'sup' : j.status==='closing' ? 'scl' : j.status==='today' ? 'std' : 'sxx';

  document.getElementById('mHd').innerHTML =
    '<button class="mcl" onclick="document.getElementById(\'mov\').classList.remove(\'op\');document.body.style.overflow=\'\'">✕</button>'
    + '<div class="mor"><div class="moi">' + j.icon + '</div><div><div class="mon">' + j.org + '</div><div class="mtt">' + j.title + '</div></div></div>'
    + '<div class="mtgs">' + j.tags.map(t => '<span class="mtg">' + t + '</span>').join('')
    + '<span class="sb ' + statusClass + '" style="margin-left:7px">' + statusLabel + '</span></div>';

  var datesHtml = Object.entries(j.dates).map(function(e) {
    return '<div class="di"><div class="dl">' + e[0] + '</div><div class="dv">' + e[1] + '</div></div>';
  }).join('');

  document.getElementById('mBody').innerHTML =
    '<div class="ms"><h3><span>📋</span> Overview</h3><p>' + j.overview + '</p></div>'
    + '<div class="ms"><h3><span>✅</span> Eligibility</h3><ul>' + j.elig.map(e => '<li>' + e + '</li>').join('') + '</ul></div>'
    + '<div class="ms"><h3><span>💰</span> Salary & Benefits</h3><p style="color:var(--teal);font-weight:700;font-size:15.5px;margin-bottom:7px">' + j.salary + '</p><ul>' + j.benefits.map(b => '<li>' + b + '</li>').join('') + '</ul></div>'
    + '<div class="ms"><h3><span>📅</span> Important Dates</h3><div class="dgrid">' + datesHtml + '</div></div>'
    + '<div class="ms"><h3><span>📝</span> How to Apply</h3><div class="stps">' + j.steps.map((s, i) => '<div class="str"><div class="stn">' + (i+1) + '</div><div class="stx">' + s + '</div></div>').join('') + '</div></div>'
    + '<div style="height:20px"></div>';

  var isSaved   = saved.includes(j.id);
  var isApplied = appliedJobs.includes(j.id);
  document.getElementById('mFt').innerHTML =
    '<button class="baL" onclick="window.open(\'' + j.website + '\',\'_blank\')">Apply on Official Website →</button>'
    + '<button class="baL" style="background:var(--nm);flex:0.55" onclick="window.open(\'' + j.pdf + '\',\'_blank\')">📄 PDF</button>'
    + '<button class="bsL" id="mSvBtn" onclick="toggleSaveModal(' + j.id + ')">' + (isSaved ? '🔖 Saved' : '🔖 Save') + '</button>'
    + '<button class="bsL" id="mApBtn" style="' + (isApplied ? 'border-color:var(--ok);color:var(--ok)' : '') + '" onclick="markApplied(' + j.id + ')">' + (isApplied ? '✅ Applied' : 'Mark Applied') + '</button>';

  document.getElementById('mov').classList.add('op');
  document.body.style.overflow = 'hidden';
}

function toggleSaveModal(id) {
  if (!currentUser) { toast('Please login to save jobs', 'e'); return; }
  var i = saved.indexOf(id);
  if (i > -1) saved.splice(i, 1); else saved.push(id);
  localStorage.setItem('gt_sv', JSON.stringify(saved));
  document.getElementById('mSvBtn').textContent = saved.includes(id) ? '🔖 Saved' : '🔖 Save';
  initHome(); renderJobs(); renderSaved();
}

function markApplied(id) {
  if (!currentUser) { toast('Please login first', 'e'); return; }
  var i = appliedJobs.indexOf(id);
  if (i > -1) appliedJobs.splice(i, 1); else { appliedJobs.push(id); toast('Marked as applied ✅', 'g'); }
  localStorage.setItem('gt_ap', JSON.stringify(appliedJobs));
  var btn = document.getElementById('mApBtn');
  if (btn) {
    btn.textContent = appliedJobs.includes(id) ? '✅ Applied' : 'Mark Applied';
    btn.style = appliedJobs.includes(id) ? 'border-color:var(--ok);color:var(--ok)' : '';
  }
  if (curPage === 'dash') renderDash();
}

function closeMov(e) {
  if (e.target === document.getElementById('mov')) {
    document.getElementById('mov').classList.remove('op');
    document.body.style.overflow = '';
  }
}

/* DASHBOARD */
function renderDash() {
  var lock    = document.getElementById('dashLock');
  var content = document.getElementById('dashContent');
  if (!currentUser) { lock.style.display = ''; content.style.display = 'none'; return; }
  lock.style.display = 'none'; content.style.display = '';
  document.getElementById('dashWelcome').textContent = 'Welcome back, ' + currentUser.name.split(' ')[0] + '! 👋';
  document.getElementById('evbar').style.display = prefs.emailVerified ? 'none' : 'flex';

  var savedJ   = JOBS.filter(j => saved.includes(j.id));
  var appJ     = JOBS.filter(j => appliedJobs.includes(j.id));
  var closingN = JOBS.filter(j => j.status === 'closing' || j.status === 'today').length;

  document.getElementById('dashStats').innerHTML =
    '<div class="dstat"><div class="dsl">Saved Jobs</div><div class="dsv">' + saved.length + '</div><div class="dss">Bookmarked positions</div></div>'
    + '<div class="dstat"><div class="dsl">Applied Jobs</div><div class="dsv">' + appliedJobs.length + '</div><div class="dss">Manually marked</div></div>'
    + '<div class="dstat"><div class="dsl">Closing Soon</div><div class="dsv" style="color:var(--warn)">' + closingN + '</div><div class="dss">Apply immediately</div></div>'
    + '<div class="dstat"><div class="dsl">Active Listings</div><div class="dsv">' + JOBS.filter(j => j.status !== 'closed').length + '</div><div class="dss">Open right now</div></div>';

  var savedRowsHtml = savedJ.length
    ? savedJ.map(j => '<div class="drow" onclick="openMov(' + j.id + ')"><span class="dri">' + j.icon + '</span><div><div class="drt">' + j.title + '</div><div class="drs">' + j.org + ' - ' + fmtDate(j.lastDate) + '</div></div></div>').join('')
    : '<div style="padding:18px;text-align:center;color:var(--muted);font-size:13px">No saved jobs yet. Browse and bookmark!</div>';

  var appRowsHtml = appJ.length
    ? appJ.map(j => '<div class="aprow" style="cursor:pointer" onclick="openMov(' + j.id + ')"><input type="checkbox" checked onchange="markApplied(' + j.id + ')" onclick="event.stopPropagation()"><span style="font-size:13px;color:var(--text);font-weight:500">' + j.title + '</span></div>').join('')
    : '<div style="padding:18px;text-align:center;color:var(--muted);font-size:13px">No applied jobs yet.</div>';

  document.getElementById('dashPanels').innerHTML =
    '<div class="dpanel"><div class="dph"><span>🔖 Saved Jobs</span><span class="dpb">' + saved.length + '</span></div><div style="max-height:240px;overflow-y:auto">' + savedRowsHtml + '</div></div>'
    + '<div class="dpanel"><div class="dph"><span>✅ Applied Jobs</span><span class="dpb">' + appliedJobs.length + '</span></div><div style="max-height:240px;overflow-y:auto">' + appRowsHtml + '</div></div>';

  document.getElementById('dashDeadlines').innerHTML = JOBS.filter(j => j.status !== 'closed')
    .sort((a, b) => new Date(a.lastDate) - new Date(b.lastDate)).slice(0, 6)
    .map(function(j) {
      var d = daysLeft(j.lastDate);
      var cls = d <= 0 ? 'dlu' : d <= 7 ? 'dlw' : 'dlg';
      var lbl = d <= 0 ? 'TODAY' : d === 1 ? '1 day' : d + ' days';
      return '<div class="dlrow" onclick="openMov(' + j.id + ')"><span class="dlt">' + j.title + '</span><span class="dld ' + cls + '">' + lbl + '</span></div>';
    }).join('');

  var catBtns = ['upsc','ssc','banking','railways','defence','teaching','psu'].map(c =>
    '<button onclick="toggleCatPref(\'' + c + '\',this)" class="fc ' + (prefs.cats.includes(c) ? 'on' : '') + '" style="font-size:11px;padding:4px 11px">' + c.toUpperCase() + '</button>'
  ).join('');

  document.getElementById('prefPanel').innerHTML =
    '<div class="ptgl"><div><div style="font-size:13.5px;color:var(--text)">📧 Email Job Alerts</div><div style="font-size:11.5px;color:var(--muted)">New jobs matching your interests</div></div><label class="toggle"><input type="checkbox" ' + (prefs.emailAlerts ? 'checked' : '') + ' onchange="setPref(\'emailAlerts\',this.checked)"><span class="tslider"></span></label></div>'
    + '<div class="ptgl"><div><div style="font-size:13.5px;color:var(--text)">📱 SMS Alerts</div><div style="font-size:11.5px;color:var(--muted)">Deadline reminders via SMS</div></div><label class="toggle"><input type="checkbox" ' + (prefs.smsAlerts ? 'checked' : '') + ' onchange="setPref(\'smsAlerts\',this.checked)"><span class="tslider"></span></label></div>'
    + '<div class="ptgl" style="flex-direction:column;align-items:flex-start;gap:8px;border-bottom:0;padding-top:12px"><div style="font-size:13.5px;color:var(--text)">📂 Preferred Categories</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + catBtns + '</div></div>'
    + '<div class="ptgl" style="margin-top:10px"><div><div style="font-size:13px;color:var(--text)">👤 ' + currentUser.email + '</div><div style="font-size:11px;color:var(--muted)">' + (prefs.emailVerified ? '✅ Email Verified' : '⚠️ Email not verified') + '</div></div>'
    + (!prefs.emailVerified ? '<button onclick="sendVerify()" style="background:var(--amber);color:#fff;border:none;padding:5px 12px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer">Verify</button>' : '') + '</div>';
}

function setPref(k, v) {
  prefs[k] = v;
  localStorage.setItem('gt_prefs', JSON.stringify(prefs));
  toast(v ? k + ' enabled' : k + ' disabled');
}
function toggleCatPref(c, btn) {
  var i = prefs.cats.indexOf(c);
  if (i > -1) prefs.cats.splice(i, 1); else prefs.cats.push(c);
  btn.classList.toggle('on', prefs.cats.includes(c));
  localStorage.setItem('gt_prefs', JSON.stringify(prefs));
}
function sendVerify() {
  prefs.emailVerified = true;
  localStorage.setItem('gt_prefs', JSON.stringify(prefs));
  toast('Email verified! Job alerts are now active.', 'g');
  renderDash();
}

/* AUTH */
var authMode = 'login';

function openAuth(mode) {
  authMode = mode;
  document.getElementById('amov').classList.add('op');
  document.body.style.overflow = 'hidden';
  var tabs = document.querySelectorAll('.amtab');
  tabs.forEach(function(t, i) { t.classList.toggle('on', i === (mode === 'signup' ? 1 : 0)); });
  buildForm(mode);
}

function closeAmov(e) {
  if (e.target === document.getElementById('amov')) {
    document.getElementById('amov').classList.remove('op');
    document.body.style.overflow = '';
  }
}

function switchAm(mode, btn) {
  authMode = mode;
  document.querySelectorAll('.amtab').forEach(t => t.classList.remove('on'));
  if (btn) btn.classList.add('on');
  document.getElementById('amTitle').textContent = mode === 'login' ? 'Login to GovTrack' : 'Create Your Account';
  document.getElementById('amSub').textContent   = mode === 'login' ? 'Access personalized job alerts and saved jobs' : 'Join 8.3L+ aspirants tracking government jobs';
  buildForm(mode);
}

function buildForm(mode) {
  var body = document.getElementById('amBody');
  if (mode === 'login') {
    body.innerHTML =
      '<div class="af"><label>Email Address</label><input type="email" id="lEmail" placeholder="your@email.com"><div class="er" id="lEE">Enter a valid email address</div></div>'
      + '<div class="af"><label>Mobile Number</label><div class="phrow"><input type="tel" id="lPhone" placeholder="10-digit mobile number" maxlength="10"><button class="sbtn2" id="lOBtn" onclick="sendOTP(\'l\')">Send OTP</button></div><div class="er" id="lPE">Enter valid 10-digit number</div></div>'
      + '<div id="lOtpSec" style="display:none"><div class="af"><label>Enter 6-Digit OTP</label><div class="otprow" id="lORow"></div><div class="otmr">Resend in <span id="lTmr">30</span>s &nbsp;&bull;&nbsp; <a id="lResend" onclick="resendOTP(\'l\')" style="display:none;cursor:pointer;color:var(--teal)">Resend OTP</a></div></div></div>'
      + '<button class="amsbtn" onclick="doLogin()">Login to GovTrack</button>'
      + '<div class="ammsg">New here? <a onclick="switchAm(\'signup\',document.querySelectorAll(\'.amtab\')[1])">Create account</a></div>';
    buildOTPBoxes('lORow');
  } else {
    body.innerHTML =
      '<div class="af"><label>Full Name</label><input type="text" id="sName" placeholder="Your full name"><div class="er" id="sNE">Enter your full name</div></div>'
      + '<div class="af"><label>Email Address</label><input type="email" id="sEmail" placeholder="your@email.com"><div class="er" id="sEE">Enter a valid email address</div></div>'
      + '<div class="af"><label>Mobile Number</label><div class="phrow"><input type="tel" id="sPhone" placeholder="10-digit mobile number" maxlength="10"><button class="sbtn2" id="sOBtn" onclick="sendOTP(\'s\')">Send OTP</button></div><div class="er" id="sPE">Enter valid 10-digit number</div></div>'
      + '<div id="sOtpSec" style="display:none"><div class="af"><label>Enter 6-Digit OTP</label><div class="otprow" id="sORow"></div><div class="otmr">Resend in <span id="sTmr">30</span>s &nbsp;&bull;&nbsp; <a id="sResend" onclick="resendOTP(\'s\')" style="display:none;cursor:pointer;color:var(--teal)">Resend OTP</a></div></div></div>'
      + '<div class="af"><label>Preferred Job Category</label><select id="sCat"><option value="all">All Categories</option><option value="upsc">UPSC / Civil Services</option><option value="ssc">SSC Exams</option><option value="banking">Banking</option><option value="railways">Railways</option><option value="defence">Defence & Police</option></select></div>'
      + '<button class="amsbtn" onclick="doSignup()">Create Account</button>'
      + '<div class="ammsg">Already have an account? <a onclick="switchAm(\'login\',document.querySelectorAll(\'.amtab\')[0])">Login</a></div>';
    buildOTPBoxes('sORow');
  }
}

function buildOTPBoxes(rowId) {
  var row = document.getElementById(rowId); if (!row) return;
  row.innerHTML = '';
  for (var i = 0; i < 6; i++) {
    var inp = document.createElement('input');
    inp.type = 'text'; inp.maxLength = 1; inp.inputMode = 'numeric';
    inp.oninput   = function() { this.value = this.value.replace(/\D/, ''); if (this.value && this.nextElementSibling) this.nextElementSibling.focus(); };
    inp.onkeydown = function(e) { if (e.key === 'Backspace' && !this.value && this.previousElementSibling) this.previousElementSibling.focus(); };
    row.appendChild(inp);
  }
}

function getOTP(rowId) { return Array.from(document.querySelectorAll('#' + rowId + ' input')).map(i => i.value).join(''); }

function sendOTP(p) {
  var phone = document.getElementById(p + 'Phone').value;
  if (!/^\d{10}$/.test(phone)) { document.getElementById(p + 'PE').classList.add('sh'); return; }
  document.getElementById(p + 'PE').classList.remove('sh');
  generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
  document.getElementById(p + 'OtpSec').style.display = 'block';
  document.getElementById(p + 'OBtn').disabled = true;
  toast('OTP sent! Demo OTP: ' + generatedOTP, 'g');
  startTimer(p);
}

function startTimer(p) {
  var t = 30;
  document.getElementById(p + 'Tmr').textContent = t;
  document.getElementById(p + 'Resend').style.display = 'none';
  if (otpTimer) clearInterval(otpTimer);
  otpTimer = setInterval(function() {
    t--;
    var el = document.getElementById(p + 'Tmr'); if (el) el.textContent = t;
    if (t <= 0) { clearInterval(otpTimer); var rs = document.getElementById(p + 'Resend'); if (rs) rs.style.display = 'inline'; }
  }, 1000);
}

function resendOTP(p) {
  generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
  toast('New OTP: ' + generatedOTP, 'g');
  startTimer(p);
  buildOTPBoxes(p + 'ORow');
}

function doLogin() {
  var email = document.getElementById('lEmail').value;
  if (!email || !email.includes('@')) { document.getElementById('lEE').classList.add('sh'); return; }
  document.getElementById('lEE').classList.remove('sh');
  var otpSec = document.getElementById('lOtpSec');
  if (!otpSec || otpSec.style.display === 'none') { toast('Please enter your mobile number and click Send OTP', 'e'); return; }
  if (getOTP('lORow') !== generatedOTP) { toast('Invalid OTP. Please try again.', 'e'); return; }
  var users = JSON.parse(localStorage.getItem('gt_users') || '[]');
  var user = users.find(u => u.email === email);
  if (!user) {
    user = { id: Date.now(), name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email: email, phone: document.getElementById('lPhone').value, createdAt: new Date().toISOString() };
    users.push(user); localStorage.setItem('gt_users', JSON.stringify(users));
  }
  currentUser = user; localStorage.setItem('gt_user', JSON.stringify(user));
  document.getElementById('amov').classList.remove('op'); document.body.style.overflow = '';
  updateAuthUI();
  toast('Welcome back, ' + user.name + '!', 'g');
}

function doSignup() {
  var name  = document.getElementById('sName').value.trim();
  var email = document.getElementById('sEmail').value.trim();
  var cat   = document.getElementById('sCat').value;
  var ok = true;
  if (!name)  { document.getElementById('sNE').classList.add('sh'); ok = false; } else document.getElementById('sNE').classList.remove('sh');
  if (!email || !email.includes('@')) { document.getElementById('sEE').classList.add('sh'); ok = false; } else document.getElementById('sEE').classList.remove('sh');
  if (!ok) return;
  var otpSec = document.getElementById('sOtpSec');
  if (!otpSec || otpSec.style.display === 'none') { toast('Please enter your mobile number and click Send OTP', 'e'); return; }
  if (getOTP('sORow') !== generatedOTP) { toast('Invalid OTP. Please try again.', 'e'); return; }
  var users = JSON.parse(localStorage.getItem('gt_users') || '[]');
  if (users.find(u => u.email === email)) { toast('Account already exists. Please login.', 'e'); switchAm('login', null); return; }
  var user = { id: Date.now(), name: name, email: email, phone: document.getElementById('sPhone').value, cat: cat, createdAt: new Date().toISOString() };
  users.push(user); localStorage.setItem('gt_users', JSON.stringify(users));
  currentUser = user; localStorage.setItem('gt_user', JSON.stringify(user));
  if (cat !== 'all') prefs.cats = [cat];
  localStorage.setItem('gt_prefs', JSON.stringify(prefs));
  document.getElementById('amov').classList.remove('op'); document.body.style.overflow = '';
  updateAuthUI();
  toast('Account created! Welcome, ' + name + '!', 'g');
}

function logout() {
  currentUser = null; localStorage.removeItem('gt_user');
  updateAuthUI(); toast('Logged out successfully.'); go('home');
}

function updateAuthUI() {
  var li = !!currentUser;
  document.getElementById('loginBtn').style.display   = li ? 'none' : '';
  document.getElementById('logoutBtn').style.display  = li ? '' : 'none';
  document.getElementById('uavWrap').style.display    = li ? '' : 'none';
  document.getElementById('nl-dash').style.display    = li ? '' : 'none';
  document.getElementById('drDash').style.display     = li ? '' : 'none';
  document.getElementById('drLogin').style.display    = li ? 'none' : '';
  if (li) { var ini = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2); document.getElementById('uavEl').textContent = ini; }
  initHome();
}

/* PREPARE */
function renderPrep() {
  document.getElementById('tipsGrid').innerHTML = TIPS.map(t =>
    '<div class="jc" style="cursor:default"><div style="font-size:30px;margin-bottom:11px">' + t.icon + '</div>'
    + '<div class="jti">' + t.title + '</div>'
    + '<div class="jor" style="font-size:12.5px;line-height:1.65;margin-bottom:0">' + t.desc + '</div></div>'
  ).join('');

  document.getElementById('sylGrid').innerHTML = SYLLABUS.map(s =>
    '<div class="syl"><h3>📋 ' + s.exam + '</h3><ul style="padding-left:16px">' + s.topics.map(t => '<li>' + t + '</li>').join('') + '</ul></div>'
  ).join('');

  document.getElementById('papGrid').innerHTML = PAPERS.map(p =>
    '<div class="papcard"><div class="papi">' + p.ico + '</div><div><div class="jti" style="font-size:13.5px">' + p.t + '</div><div class="jor" style="font-size:11.5px;margin-bottom:0">' + p.m + '</div></div></div>'
  ).join('');

  document.getElementById('planGrid').innerHTML = [
    {exam:'UPSC CSE',dur:'12-18 Months',plan:'Month 1-3: NCERT Foundation (6-12th all subjects). Month 4-6: Standard books (Laxmikanth, Bipan Chandra, Shankar IAS). Month 7-9: Optional subject. Month 10-12: Mock tests + revision + current affairs. Month 13+: Mains answer writing daily practice.'},
    {exam:'SSC CGL',dur:'4-6 Months',plan:'Month 1: Maths NCERT 6-10 + Reasoning basics. Month 2-3: Full Tier 1 mocks daily. Month 4: English grammar + 500 vocabulary words. Month 5-6: Tier 2 advanced maths + English. Target 50+ full mocks.'},
    {exam:'Banking (IBPS/SBI)',dur:'3-5 Months',plan:'Month 1: Number system, SI/CI, Ratio + Puzzles, Seating Arrangement. Month 2-3: DI + Reading Comprehension. Month 4: Speed practice - 80 questions in 60 min. Month 5: GK/Financial Awareness sprint.'},
    {exam:'RRB NTPC',dur:'3-4 Months',plan:'Month 1: GK (Static + Railway) + Basic Maths. Month 2: Reasoning (30 topics) + Current Affairs. Month 3: Science (10th level). Month 4: Full mocks + weak area revision.'},
  ].map(p =>
    '<div class="jc" style="cursor:default">'
    + '<div class="jti">📅 ' + p.exam + ' Study Plan</div>'
    + '<div style="background:rgba(26,188,156,.08);border-radius:7px;padding:7px 11px;margin:8px 0;font-size:11.5px;font-weight:700;color:var(--teal)">Duration: ' + p.dur + '</div>'
    + '<div class="jor" style="font-size:12px;line-height:1.72;margin-bottom:0">' + p.plan + '</div></div>'
  ).join('');
}

function pTab(id, btn) {
  document.querySelectorAll('.ptab').forEach(x => x.classList.remove('on'));
  document.querySelectorAll('.pcont').forEach(x => x.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('pc-' + id).classList.add('on');
}

/* HOW TO APPLY */
function renderApply() {
  document.getElementById('applySteps').innerHTML = APPLY_STEPS.map((s, i) =>
    '<div class="astep"><div class="asn">' + (i+1) + '</div>'
    + '<div class="asc"><h3>' + s.icon + ' ' + s.title + '</h3><p>' + s.desc + '</p>'
    + '<div class="ptip">Pro Tip: ' + s.tip + '</div></div></div>'
  ).join('');

  document.getElementById('docsGrid').innerHTML = DOCS.map(d =>
    '<div class="jc" style="cursor:default"><div style="font-size:28px;margin-bottom:9px">' + d.icon + '</div>'
    + '<div class="jti">' + d.title + '</div>'
    + '<ul style="margin-top:9px;padding-left:15px">' + d.items.map(i => '<li style="font-size:12.5px;color:var(--muted);margin-bottom:4px">' + i + '</li>').join('') + '</ul></div>'
  ).join('');
}

/* SEARCH */
function doSuggest(v) {
  var box = document.getElementById('sgbox');
  if (!v.trim()) { box.style.display = 'none'; return; }
  var sm = SUGGESTS.filter(s => s.toLowerCase().includes(v.toLowerCase())).slice(0, 4);
  var jm = JOBS.filter(j => j.title.toLowerCase().includes(v.toLowerCase()) || j.org.toLowerCase().includes(v.toLowerCase())).slice(0, 3);
  var all = sm.map(s => ({ t: 's', txt: s })).concat(jm.map(j => ({ t: 'j', txt: j.title, id: j.id })));
  if (!all.length) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  box.innerHTML = all.map(a =>
    '<div class="sgi" onclick="' + (a.t === 'j' ? 'openMov(' + a.id + ')' : 'qSearch(\'' + a.txt + '\')') + '">'
    + '<span>' + (a.t === 'j' ? '💼' : '🔍') + '</span>' + a.txt + '</div>'
  ).join('');
}

function qSearch(q) { document.getElementById('hSrch').value = q; document.getElementById('sgbox').style.display = 'none'; runSearch(q); }
function runSearch(v) {
  document.getElementById('sgbox').style.display = 'none';
  if (!v.trim()) return;
  go('jobs');
  setTimeout(function() { var el = document.getElementById('jSrch'); if (el) { el.value = v; renderJobs(); } }, 120);
}

document.addEventListener('click', function(e) {
  if (!e.target.closest('.sbox') && !e.target.closest('.sgbox')) document.getElementById('sgbox').style.display = 'none';
  if (!e.target.closest('#ndrop') && !e.target.closest('.nib')) document.getElementById('ndrop').classList.remove('op');
});

/* CHATBOT */
var QQS = ['Jobs for B.Tech','Banking exams','SSC guide','How to apply?','Age limits','Salary info'];

function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('cwin').classList.toggle('op', chatOpen);
  if (chatOpen && document.getElementById('cmsgs').children.length === 0) {
    addMsg('b', 'Hello! I am GovTrack AI, your personal job guide!\n\nI help you find government jobs, check eligibility, and guide preparation. What would you like to know?');
    renderQQS();
  }
}
function renderQQS() {
  document.getElementById('cqs').innerHTML = QQS.map(q => '<button class="cq" onclick="sendChat(\'' + q + '\')">' + q + '</button>').join('');
}
function addMsg(who, txt) {
  var box = document.getElementById('cmsgs');
  var d = document.createElement('div');
  d.className = 'cm cm' + (who === 'b' ? 'b' : 'u');
  d.innerHTML = txt.replace(/\n/g, '<br>');
  box.appendChild(d); box.scrollTop = box.scrollHeight;
}
function sendChat(msg) {
  if (!msg.trim()) return;
  document.getElementById('cinp').value = '';
  addMsg('u', msg);
  document.getElementById('cqs').innerHTML = '';
  var typ = document.getElementById('ctyp'); typ.classList.add('sh');
  setTimeout(function() { typ.classList.remove('sh'); addMsg('b', getAI(msg.toLowerCase())); renderQQS(); }, 700 + Math.random() * 600);
}
function getAI(m) {
  if (m.includes('btech') || m.includes('b.tech') || m.includes('engineer')) return AI_KB.btech;
  if (m.includes('ssc')) return AI_KB.ssc;
  if (m.includes('bank') || m.includes('ibps') || m.includes('sbi')) return AI_KB.banking;
  if (m.includes('upsc') || m.includes('ias') || m.includes('civil')) return AI_KB.upsc;
  if (m.includes('rail') || m.includes('rrb') || m.includes('ntpc')) return AI_KB.railway;
  if (m.includes('12th') || m.includes('inter')) return AI_KB['12th'];
  if (m.includes('apply') || m.includes('register') || m.includes('form')) return AI_KB.apply;
  if (m.includes('prepar') || m.includes('study') || m.includes('syllab')) return AI_KB.prepare;
  if (m.includes('age') || m.includes('limit')) return AI_KB.age;
  if (m.includes('salary') || m.includes('pay') || m.includes('benefit')) return AI_KB.salary;
  if (m.includes('graduate') || m.includes('bsc') || m.includes('bcom')) return AI_KB.banking;
  return AI_KB.default;
}

/* NOTIFICATIONS & ALERT */
function toggleNotif() { document.getElementById('ndrop').classList.toggle('op'); }
function setAlert() {
  var e = document.getElementById('alEmail');
  if (!e.value || !e.value.includes('@')) { e.style.borderColor = 'var(--err)'; return; }
  e.style.borderColor = '';
  var m = document.getElementById('alMsg'); m.style.display = 'block'; e.value = '';
  setTimeout(function() { m.style.display = 'none'; }, 5000);
}

/* UTILITIES */
function fmtDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
function daysLeft(d) { var n = new Date(); n.setHours(0,0,0,0); var e = new Date(d); e.setHours(0,0,0,0); return Math.round((e - n) / 86400000); }

function toast(msg, type) {
  var t = document.createElement('div');
  t.className = 'toast' + (type === 'g' ? ' tg' : type === 'e' ? ' te' : '');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function() { t.remove(); }, 3500);
}

window.addEventListener('scroll', function() { document.getElementById('scTop').classList.toggle('v', scrollY > 300); });

/* AUTO-UPDATE SIMULATION */
var lc = 2847;
setInterval(function() {
  lc += Math.floor(Math.random() * 3) + 1;
  ['hLC', 'hj'].forEach(function(id) { var e = document.getElementById(id); if (e) e.textContent = lc.toLocaleString(); });
  var ac = document.getElementById('actCtr'); if (ac) ac.textContent = 120 + Math.floor((lc - 2847) / 18);
}, 7200);

/* INIT */
if (currentUser) updateAuthUI(); else initHome();
renderJobs();
renderPrep();
renderApply();
