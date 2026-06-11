// ═══════════════════════════════════════════════
// models/Alert.js – Job Alert Subscriptions
// ═══════════════════════════════════════════════
const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  email      : { type: String, required: true, lowercase: true },
  phone      : { type: String, default: '' },
  categories : { type: [String], default: [] },
  qual       : { type: String, default: 'any' },
  location   : { type: String, default: 'pan india' },
  isActive   : { type: Boolean, default: true },
  userId     : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Alert', AlertSchema);
