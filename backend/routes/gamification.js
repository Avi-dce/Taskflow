const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const PomodoroSession = require('../models/PomodoroSession');
const auth = require('../middleware/auth');

const LEVEL_NAMES = [
  '', 'Beginner', 'Learner', 'Doer', 'Achiever', 'Productive',
  'Focused', 'Expert', 'Master', 'Legend', 'Grandmaster'
];

// GET /api/gamification/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const xpNeeded = user.level * 100;
    const levelName = LEVEL_NAMES[Math.min(user.level, LEVEL_NAMES.length-1)] || 'Grandmaster';
    res.json({
      xp: user.xp, level: user.level, xpNeeded, levelName,
      streak: user.streak, longestStreak: user.longestStreak,
      achievements: user.achievements,
      weeklyGoals: user.weeklyGoals
    });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET /api/gamification/leaderboard - top users by XP (same app)
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const users = await User.find({})
      .select('name level xp streak achievements')
      .sort({ level: -1, xp: -1 })
      .limit(10);
    res.json(users.map((u,i) => ({
      rank: i+1, name: u.name, level: u.level, xp: u.xp,
      streak: u.streak, badges: u.achievements.length,
      levelName: LEVEL_NAMES[Math.min(u.level, LEVEL_NAMES.length-1)]
    })));
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
