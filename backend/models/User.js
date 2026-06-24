const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const achievementSchema = new mongoose.Schema({
  id: String,
  name: String,
  icon: String,
  description: String,
  unlockedAt: { type: Date, default: Date.now }
});

const weeklyGoalSchema = new mongoose.Schema({
  weekStart: Date,
  target: { type: Number, default: 20 },
  completed: { type: Number, default: 0 },
  achieved: { type: Boolean, default: false }
});

const workspaceSchema = new mongoose.Schema({
  id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  name: { type: String, required: true },
  icon: { type: String, default: '📁' },
  color: { type: String, default: '#a78bfa' }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, required: true, minlength: 6 },
  emailReminders: { type: Boolean, default: true },
  theme: { type: String, enum: ['dark','light'], default: 'dark' },
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: Date.now },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  achievements: [achievementSchema],
  weeklyGoals: [weeklyGoalSchema],
  telegramChatId: { type: String, default: null },
  telegramReminders: { type: Boolean, default: false },
  workspaces: {
    type: [workspaceSchema],
    default: () => [
      { name: 'Personal', icon: '🏠', color: '#a78bfa' },
      { name: 'Work', icon: '💼', color: '#3b82f6' }
    ]
  },
  activeWorkspace: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(p) {
  return await bcrypt.compare(p, this.password);
};

// XP levels: every 100 XP = 1 level
userSchema.methods.addXP = async function(amount) {
  this.xp += amount;
  this.level = Math.floor(this.xp / 100) + 1;
  await this.save();
};

module.exports = mongoose.model('User', userSchema);
