const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const auth = require('../middleware/auth');

// GET /api/habits
router.get('/', auth, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user.id, active: true });
    res.json(habits);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST /api/habits
router.post('/', auth, async (req, res) => {
  try {
    const habit = await Habit.create({ user: req.user.id, ...req.body });
    res.status(201).json(habit);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

// PUT /api/habits/:id/log  — toggle today's completion
router.put('/:id/log', auth, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const today = new Date(); today.setHours(0, 0, 0, 0);

    const existingLog = habit.logs.find(l => {
      const d = new Date(l.date); d.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime();
    });

    if (existingLog) {
      existingLog.completed = !existingLog.completed;
    } else {
      habit.logs.push({ date: today, completed: true });
    }

    // Recalculate streak from sorted completed logs
    const sortedDates = habit.logs
      .filter(l => l.completed)
      .map(l => { const d = new Date(l.date); d.setHours(0,0,0,0); return d.getTime(); })
      .sort((a, b) => b - a);

    let streak = 0;
    for (let i = 0; i < sortedDates.length; i++) {
      const expected = today.getTime() - i * 86400000;
      if (sortedDates[i] === expected) streak++;
      else break;
    }

    habit.streak = streak;
    if (streak > habit.longestStreak) habit.longestStreak = streak;
    await habit.save();
    res.json(habit);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// PUT /api/habits/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json(habit);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// DELETE /api/habits/:id  — soft delete
router.delete('/:id', auth, async (req, res) => {
  try {
    await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { active: false }
    );
    res.json({ message: 'Habit removed' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
