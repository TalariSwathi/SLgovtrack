# 🏛️ SLGovTrack – India's Government Job & Exam Tracker

> A full-stack, production-ready web application that **automatically** fetches, stores, and displays the latest Indian government job notifications from official sources — with deadline alerts, user authentication, saved jobs, and an AI chatbot.

---

## 📑 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Live Data Sources](#live-data-sources)
4. [Features](#features)
5. [Tech Stack](#tech-stack)
6. [Project Structure](#project-structure)
7. [Setup & Installation](#setup--installation)
8. [Environment Variables](#environment-variables)
9. [Running the Project](#running-the-project)
10. [How the Scraper Works](#how-the-scraper-works)
11. [How the Scheduler Works](#how-the-scheduler-works)
12. [API Endpoints](#api-endpoints)
13. [Database Schema](#database-schema)
14. [Changes Made (Upgrade Log)](#changes-made-upgrade-log)
15. [Production Deployment](#production-deployment)
16. [Disclaimer](#disclaimer)

---

## Project Overview

SLGovTrack tracks government job and competitive exam notifications from **official Indian government websites**. Users can browse listings, filter by category/qualification, save jobs, set up deadline alerts (email + SMS), and get personalized recommendations.

**The Problem Solved in This Upgrade:** The original database contained static data from 2024–2025. Government websites frequently change their HTML structure, so old scrapers stopped working. This upgrade replaces all static data with a live Python scraper that runs every 4 hours automatically, pulling fresh notifications directly from official portals.

---

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                      FRONTEND (Static)                      │
│  index.html + css/style.css + js/app.js + js/data.js        │
│  • Vanilla JS SPA (no framework)                            │
│  • Calls Node.js REST API for live job data                 │
│  • Falls back to js/data.js (static) if API unavailable     │
└────────────────────┬───────────────────────────────────────┘
                     │ HTTP REST (CORS)
┌────────────────────▼───────────────────────────────────────┐
│                   BACKEND (Node.js / Express)               │
│  server.js                                                  │
│  • REST API: /api/jobs, /api/auth, /api/users, /api/alerts  │
│  • /api/scraper  – admin trigger endpoint                   │
│  • node-cron scheduler (runs every hour + 4-hour scrape)    │
└──────────┬──────────────────────────┬──────────────────────┘
           │                          │ spawn child process
┌──────────▼─────────┐   ┌───────────▼──────────────────────┐
│   MongoDB Atlas /   │   │   Python Scraper                  │
│   Local MongoDB     │   │   backend/scraper/scraper.py      │
│   • jobs collection │   │   • Runs every 4 hours via cron   │
│   • users collection│   │   • Scrapes 6 official sites      │
│   • alerts          │   │   • Deduplicates by title+org hash│
└─────────────────────┘   │   • Upserts new jobs to MongoDB   │
                          └───────────────────────────────────┘
```

---

## Live Data Sources

All notification sources are **official government websites only**:

| Source | URL | Data |
|--------|-----|------|
| SSC (Staff Selection Commission) | https://ssc.gov.in | CGL, CHSL, GD, MTS, CPO |
| UPSC | https://upsc.gov.in | Civil Services, NDA, CDS, CAPF |
| IBPS | https://www.ibps.in | PO, Clerk, RRB, Specialist Officer |
| Railway Recruitment Board | https://rrbchennai.gov.in / rrbcdg.gov.in | NTPC, ALP, Group D, RPF |
| State Bank of India | https://sbi.co.in/web/careers | Clerk, PO, Specialist, Apprentice |
| NCS Portal (Govt aggregator) | https://www.ncs.gov.in | All central/state govt jobs |

---

## Features

- **Auto-updating** – Python scraper runs every 4 hours; no manual data entry required
- **Deduplication** – MD5 hash of title+org prevents duplicate entries
- **Smart filters** – by category, qualification, location, status
- **Job status auto-update** – upcoming → closing soon → last date today → closed (updates hourly)
- **User authentication** – OTP via SMS/email (Twilio + Nodemailer)
- **Saved jobs** – bookmark and track applied jobs
- **Deadline alerts** – SMS + email 1–2 days before last date
- **AI Chatbot** – answers eligibility, preparation, and salary questions
- **Dashboard** – personalized stats, deadlines, preferences
- **Preparation Hub** – study tips, syllabus, previous papers, study plans
- **Responsive UI** – mobile-first design, no framework dependencies
- **Production-ready** – Helmet, CORS, rate limiting, Morgan logging

---

## Tech Stack

**Frontend**
- Vanilla HTML5 / CSS3 / JavaScript (ES6)
- Google Fonts (Poppins)
- No framework — runs as a static file served via Live Server or any CDN

**Backend**
- Node.js 18+ with Express 4.x
- MongoDB (Mongoose ODM)
- node-cron (task scheduling)
- JWT (authentication)
- Twilio (SMS OTP + deadline SMS alerts)
- Nodemailer / Gmail (email OTP + deadline alerts)
- Helmet, Morgan, express-rate-limit (security + logging)

**Scraper**
- Python 3.9+
- requests + BeautifulSoup4 + lxml (HTML parsing)
- pymongo (direct DB write)
- python-dotenv (shared .env config)

---

## Project Structure

```
SLgovtrack/
├── index.html                    # Frontend SPA entry point
├── css/
│   └── style.css                 # All styles
├── js/
│   ├── app.js                    # Frontend application logic
│   └── data.js                   # Static fallback data + AI KB
└── backend/
    ├── server.js                 # Express app + startup
    ├── package.json
    ├── .env                      # Your secrets (not committed)
    ├── .env.example              # Template for .env
    ├── config/
    │   ├── jobsData.js           # Static fallback job data
    │   └── mailer.js             # Nodemailer config + email templates
    ├── models/
    │   ├── Job.js                # MongoDB Job schema
    │   ├── User.js               # MongoDB User schema
    │   └── Alert.js              # MongoDB Alert schema
    ├── controllers/
    │   ├── jobController.js      # Job CRUD logic
    │   └── authController.js     # Auth logic (OTP, JWT)
    ├── routes/
    │   ├── jobs.js               # GET /api/jobs
    │   ├── auth.js               # POST /api/auth/*
    │   ├── users.js              # GET/PATCH /api/users/*
    │   ├── alerts.js             # POST /api/alerts/*
    │   ├── notifications.js      # GET/PATCH /api/notifications/*
    │   └── scraper.js            # POST /api/scraper/run  ← NEW
    ├── cron/
    │   └── scheduler.js          # All cron jobs (scraper + alerts)  ← UPGRADED
    ├── middleware/               # Auth middleware, validators
    ├── utils/
    │   ├── sms.js                # Twilio SMS helper
    │   └── otp.js                # OTP generation/verification
    └── scraper/                  # ← NEW FOLDER
        ├── scraper.py            # Python live scraper
        ├── requirements.txt      # Python dependencies
        └── scraper.log           # Auto-generated log file
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (local or Atlas)
- Git

### 1. Clone / Open the Project
```bash
cd "C:\Users\tswat\OneDrive\Desktop\SLgovtrack"
```

### 2. Install Node.js Dependencies
```bash
cd backend
npm install
```

### 3. Install Python Dependencies
```bash
cd scraper
pip install -r requirements.txt
# OR if you have pip3:
pip3 install -r requirements.txt
```

### 4. Configure Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Then edit .env with your real values (see Environment Variables section)
```

### 5. (Optional) Set Up MongoDB
- **Local:** Install MongoDB Community, it runs on `mongodb://localhost:27017/slgovtrack` by default
- **Atlas:** Create a free cluster at https://cloud.mongodb.com and paste the connection string into `MONGO_URI`

---

## Environment Variables

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/slgovtrack

# JWT
JWT_SECRET=your_very_long_random_secret_here
JWT_EXPIRE=7d

# OTP
OTP_EXPIRE_MINUTES=10

# Email (Gmail — enable App Passwords in your Google account)
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=GovTrack <noreply@slgovtrack.in>

# Frontend URL
FRONTEND_URL=http://127.0.0.1:5500

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Admin key for manual scraper trigger
ADMIN_KEY=change_this_to_a_strong_secret

# Scraper log level
SCRAPER_LOG_LEVEL=INFO
```

> **Note:** Twilio SMS requires `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE` — add these if you want live SMS alerts.

---

## Running the Project

### Development

**Terminal 1 – Backend API:**
```bash
cd backend
npm run dev        # uses nodemon for auto-restart
```

**Terminal 2 – Frontend:**
- Open `index.html` with VS Code Live Server (port 5500)
- Or: `npx serve . -p 5500` from the project root

**Terminal 3 – Run scraper once (to seed initial data):**
```bash
cd backend/scraper
python scraper.py
```

### Production

```bash
cd backend
NODE_ENV=production npm start
```

The scheduler auto-starts with the server — it will:
- Run the scraper immediately on startup
- Re-run every 4 hours
- Send deadline alerts at 8 AM and 6 PM IST

---

## How the Scraper Works

**File:** `backend/scraper/scraper.py`

The scraper is a standalone Python script that:

1. **Fetches** HTML or JSON from 6 official government portals using `requests` + `BeautifulSoup4`
2. **Parses** each page to extract notification titles, organisation names, last dates, and PDF links
3. **Normalises** each notice into a MongoDB-compatible Job document, auto-detecting category, qualification, vacancy count, and status
4. **Deduplicates** using an MD5 hash of `title + org` as a `scrapeId` field — identical notices are never stored twice
5. **Upserts** into MongoDB: new notices are inserted with sequential `jobId`s; existing notices are refreshed in-place

### Running the scraper manually:
```bash
python scraper.py              # run once and exit
python scraper.py --daemon     # run every 4 hours forever
python scraper.py --interval 2 # run every 2 hours
```

### Scraper log:
```
backend/scraper/scraper.log
```

---

## How the Scheduler Works

**File:** `backend/cron/scheduler.js`

The Node.js scheduler runs inside the Express server (via `node-cron`) and manages 4 jobs:

| Job | Schedule | What it does |
|-----|----------|--------------|
| **Scraper trigger** | Every 4 hours (0,4,8,12,16,20 IST) | Spawns `python scraper.py` as a child process |
| **Status sync** | Every hour | Recalculates all job statuses (upcoming/closing/today/closed) based on current date |
| **Morning alerts** | 8:00 AM IST daily | Sends SMS + email to users with jobs closing in 0/1/2 days |
| **Evening alerts** | 6:00 PM IST daily | Same as morning alerts (evening reminder) |

The scraper also runs **once on server startup** (5-second delay) to ensure fresh data immediately.

---

## API Endpoints

### Jobs
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/jobs` | All jobs (query: `?cat=ssc&status=upcoming&qual=graduate&search=clerk`) |
| GET | `/api/jobs/trending` | Top 6 most-viewed jobs |
| GET | `/api/jobs/stats` | Count by category and status |
| GET | `/api/jobs/:id` | Single job detail (increments view count) |

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/send-otp` | Send OTP to mobile |
| POST | `/api/auth/signup` | Create account (verify OTP) |
| POST | `/api/auth/login` | Login (verify OTP) |

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users/me` | Get current user profile |
| POST | `/api/users/save-job/:id` | Toggle saved job |

### Alerts
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/alerts/subscribe` | Subscribe to email/SMS alerts |
| POST | `/api/alerts/test-sms` | Send test SMS |

### Scraper (Admin)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/scraper/run` | Trigger manual scrape (requires `x-admin-key` header) |
| GET | `/api/scraper/status` | Check scraper status |

### Health
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | API info + endpoint list |
| GET | `/api/health` | Uptime + DB connection status |

---

## Database Schema

### Job Collection (`jobs`)
```js
{
  scrapeId    : String,   // MD5 dedup key (sc_xxxxxxxxxxxxxxxx)
  jobId       : Number,   // Sequential ID starting from 1
  icon        : String,   // Emoji icon
  title       : String,   // Notification title
  org         : String,   // Organisation name
  cat         : String,   // upsc|ssc|banking|railways|defence|...
  type        : String,   // Same as cat (for legacy compat)
  qual        : String,   // 10th|12th|graduate|engineering|postgraduate
  loc         : String,   // pan india / state name
  vac         : Number,   // Vacancy count
  status      : String,   // upcoming|closing|today|closed
  lastDate    : Date,     // Application last date
  posted      : Date,     // When scraped/added
  salary      : String,
  views       : Number,
  tags        : [String],
  overview    : String,
  elig        : [String],
  benefits    : [String],
  dates       : Map,      // Important dates key-value
  steps       : [String], // How to apply steps
  website     : String,   // Official site URL
  pdf         : String,   // PDF notification URL
  isActive    : Boolean,
  scrapedAt   : Date,     // Last time scraped
  source      : String,   // Which site it came from
}
```

### User Collection (`users`)
- Standard fields: name, email, phone, emailVerified, phoneVerified
- `preferredCategories`: array of job categories for personalised alerts
- `notifications`: `{ email: Boolean, sms: Boolean }`
- `savedJobs`: array of jobIds
- `appliedJobs`: array of `{ jobId, appliedAt }`
- OTP fields for login/signup

---

## Changes Made (Upgrade Log)

### New Files Created
| File | Purpose |
|------|---------|
| `backend/scraper/scraper.py` | Live Python scraper (6 official sources) |
| `backend/scraper/requirements.txt` | Python dependencies |
| `backend/routes/scraper.js` | Admin API route to trigger scraper |

### Modified Files
| File | Change |
|------|--------|
| `backend/cron/scheduler.js` | Added scraper trigger (every 4h), status sync (hourly), startup scrape |
| `backend/server.js` | Registered `/api/scraper` route |
| `backend/.env.example` | Added `ADMIN_KEY` and `SCRAPER_LOG_LEVEL` |

### Why These Changes
- **Static data was outdated** – Hardcoded 2025 dates are now past. Live scraper solves this permanently.
- **No automatic updates** – Old scheduler only sent alerts; it never fetched new data. New scheduler triggers the scraper every 4 hours.
- **No deduplication** – Old system could re-insert jobs. `scrapeId` hash prevents this.
- **No status management** – Jobs stayed "upcoming" forever. Hourly status sync fixes this.
- **Manual data entry required** – Admin had to add jobs by hand. Scraper now runs fully automatically.

---

## Production Deployment

### Using PM2 (recommended)
```bash
# Install PM2 globally
npm install -g pm2

cd backend
pm2 start server.js --name "slgovtrack-api"
pm2 save
pm2 startup      # auto-restart on reboot
```

### Using Docker (optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/ .
RUN npm install --production
EXPOSE 5000
CMD ["node", "server.js"]
```

> The Python scraper runs as a child process from within the Node server — ensure Python 3.9+ and `pip install -r scraper/requirements.txt` are done inside the container too.

### Recommended hosting
- **Backend + Scraper:** Railway, Render, DigitalOcean Droplet
- **Database:** MongoDB Atlas (free tier works for portfolio)
- **Frontend:** Vercel, Netlify, or GitHub Pages (static files)

---

## Disclaimer

SLGovTrack is **NOT** an official government website. All job data is scraped from official sources for informational purposes. Always verify details and apply directly on the official government website before the last date.

---

*Built with ❤️ for India's Aspirants | SLGovTrack v2.0*
