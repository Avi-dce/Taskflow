const express = require('express');
const router = express.Router();
const TimeLog = require('../models/TimeLog');
const auth = require('../middleware/auth');

// GET /api/timelogs
router.get('/', auth, async (req, res) => {
  try {
    const logs = await TimeLog.find({ user: req.user.id, active: false })
      .sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET /api/timelogs/summary
router.get('/summary', auth, async (req, res) => {
  try {
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate()-7);
    const data = await TimeLog.aggregate([
      { $match: { user: req.user.id, active: false, createdAt: { $gte: weekAgo } } },
      { $group: {
        _id: '$category',
        totalMinutes: { $sum: '$durationMinutes' },
        sessions: { $sum: 1 }
      }}
    ]);
    const total = data.reduce((s,d) => s + d.totalMinutes, 0);
    res.json(data.map(d => ({
      category: d._id,
      totalMinutes: d.totalMinutes,
      sessions: d.sessions,
      percentage: total > 0 ? Math.round((d.totalMinutes/total)*100) : 0,
      hours: (d.totalMinutes/60).toFixed(1)
    })));
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
