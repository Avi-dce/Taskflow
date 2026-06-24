const mongoose = require('mongoose');

const timeLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  taskTitle: String,
  category: String,
  startTime: { type: Date, required: true },
  endTime: Date,
  durationMinutes: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('TimeLog', timeLogSchema);
