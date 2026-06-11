// ═══════════════════════════════════════════════
// models/Job.js – Mongoose Job Schema
// ═══════════════════════════════════════════════
const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  jobId   : { type: Number, unique: true, required: true },
  icon    : { type: String, default: '🏛️' },
  title   : { type: String, required: true, trim: true },
  org     : { type: String, required: true, trim: true },
  cat     : { type: String, required: true, enum: ['upsc','ssc','banking','railways','defence','state','central','healthcare','teaching','psu','judiciary','accounts'] },
  type    : { type: String, required: true },
  qual    : { type: String, required: true, enum: ['10th','12th','graduate','engineering','postgraduate','any'] },
  loc     : { type: String, default: 'pan india' },
  vac     : { type: Number, required: true },
  status  : { type: String, enum: ['upcoming','closing','today','closed'], default: 'upcoming' },
  lastDate: { type: Date, required: true },
  posted  : { type: Date, default: Date.now },
  salary  : { type: String, default: 'As per rules' },
  views   : { type: Number, default: 0 },
  tags    : [String],
  overview: { type: String, default: '' },
  elig    : [String],
  benefits: [String],
  dates   : { type: Map, of: String },
  steps   : [String],
  website : { type: String, default: '' },
  pdf     : { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

JobSchema.index({ cat: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ lastDate: 1 });
JobSchema.index({ title: 'text', org: 'text' });

module.exports = mongoose.model('Job', JobSchema);
