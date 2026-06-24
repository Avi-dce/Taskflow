const express = require('express');
const router = express.Router();
const PomodoroSession = require('../models/PomodoroSession');
const auth = require('../middleware/auth');

// GET /api/pomodoro
router.get('/', auth, async (req, res) => {
  try {
    const sessions = await PomodoroSession.find({ user: req.user.id })
      .sort({ completedAt: -1 }).limit(50);
    res.json(sessions);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST /api/pomodoro
router.post('/', auth, async (req, res) => {
  try {
    const session = await PomodoroSession.create({ user: req.user.id, ...req.body });
    res.status(201).json(session);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

// GET /api/pomodoro/stats  — today's stats
router.get('/stats', auth, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const stats = await PomodoroSession.aggregate([
      { $match: { user: req.user.id, type: 'focus', completedAt: { $gte: today } } },
      { $group: { _id: null, count: { $sum: 1 }, totalMinutes: { $sum: '$duration' } } }
    ]);
    res.json(stats[0] || { count: 0, totalMinutes: 0 });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET /api/pomodoro/weekly  — last 7 days breakdown
router.get('/weekly', auth, async (req, res) => {
  try {
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const data = await PomodoroSession.aggregate([
      { $match: { user: req.user.id, type: 'focus', completedAt: { $gte: weekAgo } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        count: { $sum: 1 },
        minutes: { $sum: '$duration' }
      }},
      { $sort: { _id: 1 } }
    ]);
    res.json(data);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
