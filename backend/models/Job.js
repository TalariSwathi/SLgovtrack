
// ═══════════════════════════════════════════════
// models/Job.js – Mongoose Job Schema  v3
// ═══════════════════════════════════════════════
const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  // ── Scraper dedup key (MD5 of title+org) ────
  scrapeId : { type: String, sparse: true, default: null },

  jobId    : { type: Number, unique: true, required: true },
  icon     : { type: String, default: '🏛️' },
  title    : { type: String, required: true, trim: true },
  org      : { type: String, required: true, trim: true },
  cat      : {
    type    : String,
    required: true,
    enum    : ['upsc','ssc','banking','railways','defence','state','central',
               'healthcare','teaching','psu','judiciary','accounts'],
    default : 'central'
  },
  type     : { type: String, default: 'central' },
  qual     : {
    type   : String,
    enum   : ['10th','12th','graduate','engineering','postgraduate','any'],
    default: 'graduate'
  },
  loc      : { type: String, default: 'pan india' },
  vac      : { type: Number, default: 0 },          // 0 = unknown (from scraper)
  status   : {
    type   : String,
    enum   : ['upcoming','closing','today','closed'],
    default: 'upcoming'
  },
  lastDate : { type: Date, required: true },
  posted   : { type: Date, default: Date.now },
  salary   : { type: String, default: 'As per government rules' },
  views    : { type: Number, default: 0 },
  tags     : [String],
  overview : { type: String, default: '' },
  elig     : [String],
  benefits : [String],
  dates    : { type: Map, of: String },
  steps    : [String],
  website  : { type: String, default: '' },
  pdf      : { type: String, default: '' },
  isActive : { type: Boolean, default: true },
  source   : { type: String, default: 'manual' },   // 'scraped' | 'manual'
  scrapedAt: { type: Date, default: null },
}, { timestamps: true });

// ── INDEXES (no duplicates) ────────────────────
// scrapeId: sparse so null values don't collide
JobSchema.index({ scrapeId: 1 }, { unique: true, sparse: true });
JobSchema.index({ cat: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ lastDate: 1 });
JobSchema.index({ scrapedAt: -1 });
JobSchema.index({ title: 'text', org: 'text' });

module.exports = mongoose.model('Job', JobSchema);
