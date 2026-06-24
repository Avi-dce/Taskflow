const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, default: 'Personal' },
  priority: { type: String, default: 'medium' },
  estimatedMinutes: { type: Number, default: 0 },
  estimatedPomodoros: { type: Number, default: 1 },
  subtasks: [{ title: String }],
  tags: [String],
  isShared: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Template', templateSchema);
