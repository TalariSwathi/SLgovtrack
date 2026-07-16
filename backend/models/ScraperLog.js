// ═══════════════════════════════════════════════
// models/ScraperLog.js – Scraper run logs
// ═══════════════════════════════════════════════
const mongoose = require('mongoose');

const ScraperLogSchema = new mongoose.Schema({
  runId        : { type: String, required: true, unique: true },
  startedAt    : { type: Date, default: Date.now },
  finishedAt   : { type: Date },
  status       : { type: String, enum: ['running','success','failed','partial'], default: 'running' },
  triggeredBy  : { type: String, default: 'scheduler' }, // 'scheduler' | 'admin'
  sources      : [{
    name       : String,
    url        : String,
    status     : { type: String, enum: ['success','failed','skipped'] },
    fetched    : { type: Number, default: 0 },
    inserted   : { type: Number, default: 0 },
    updated    : { type: Number, default: 0 },
    duplicates : { type: Number, default: 0 },
    error      : { type: String, default: '' },
    durationMs : { type: Number, default: 0 }
  }],
  summary      : {
    totalFetched   : { type: Number, default: 0 },
    totalInserted  : { type: Number, default: 0 },
    totalUpdated   : { type: Number, default: 0 },
    totalDuplicates: { type: Number, default: 0 },
    totalErrors    : { type: Number, default: 0 },
    durationMs     : { type: Number, default: 0 }
  },
  errorMessage : { type: String, default: '' }
}, { timestamps: true });

ScraperLogSchema.index({ startedAt: -1 });
ScraperLogSchema.index({ status: 1 });

module.exports = mongoose.model('ScraperLog', ScraperLogSchema);
