const mongoose = require('mongoose');

const pomodoroSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  taskTitle: { type: String },
  duration: {
    type: Number,
    default: 25  // minutes
  },
  type: {
    type: String,
    enum: ['focus', 'short_break', 'long_break'],
    default: 'focus'
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('PomodoroSession', pomodoroSchema);
