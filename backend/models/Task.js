const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  completedAt: Date
});

const commentSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now }
});

const timeLogSchema = new mongoose.Schema({
  startTime: Date,
  endTime: Date,
  durationMinutes: Number
});

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workspace: { type: String, default: null },

  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 1000 },
  category: { type: String, enum: ['Study','Work','Personal','Fitness','Other'], default: 'Personal' },
  priority: { type: String, enum: ['high','medium','low'], default: 'medium' },

  completed: { type: Boolean, default: false },
  completedAt: Date,

  dueDate: Date,
  reminderTime: Date,
  reminderIntervalMinutes: { type: Number, default: 0, min: 0 },

  // Recurring
  recurring: { type: Boolean, default: false },
  recurringType: { type: String, enum: ['daily','weekly','monthly',null], default: null },
  recurringTime: String,

  // Subtasks
  subtasks: [subtaskSchema],

  // Comments
  comments: [commentSchema],

  // Time tracking
  timeLogs: [timeLogSchema],
  activeTimerStart: Date,
  totalTimeMinutes: { type: Number, default: 0 },
  estimatedMinutes: { type: Number, default: 0 },

  // Pomodoro
  pomodoroCount: { type: Number, default: 0 },
  estimatedPomodoros: { type: Number, default: 1 },

  // Dependencies
  dependsOn: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],

  // Tags
  tags: [{ type: String, trim: true }],

  // Kanban status
  status: { type: String, enum: ['todo','inprogress','done'], default: 'todo' },
  kanbanOrder: { type: Number, default: 0 },

  deadlineMissed: { type: Boolean, default: false },

  // Template
  isTemplate: { type: Boolean, default: false },
  templateName: String,

  // XP reward when completed
  xpReward: { type: Number, default: 10 }

}, { timestamps: true });

taskSchema.index({ user: 1, completed: 1, dueDate: 1 });
taskSchema.index({ user: 1, category: 1 });
taskSchema.index({ user: 1, status: 1 });
taskSchema.index({ user: 1, isTemplate: 1 });

module.exports = mongoose.model('Task', taskSchema);
