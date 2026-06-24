const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const generateToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password min 6 chars' });
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, phone });
    res.status(201).json({ token: generateToken(user._id), user: sanitize(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Email already registered' });
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid credentials' });

    // Streak logic
    const today = new Date(); today.setHours(0,0,0,0);
    const last = new Date(user.lastActiveDate); last.setHours(0,0,0,0);
    const diff = Math.floor((today - last) / 86400000);
    if (diff === 1) user.streak++;
    else if (diff > 1) user.streak = 1;
    if (user.streak > (user.longestStreak || 0)) user.longestStreak = user.streak;
    user.lastActiveDate = new Date();
    await user.save();

    res.json({ token: generateToken(user._id), user: sanitize(user) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/auth/profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone, emailReminders, theme, telegramChatId, telegramReminders } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, emailReminders, theme, telegramChatId, telegramReminders },
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/auth/change-password
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!(await user.comparePassword(currentPassword))) return res.status(400).json({ message: 'Current password wrong' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/auth/workspace
router.post('/workspace', auth, async (req, res) => {
  try {
    const { name, icon, color } = req.body;
    const user = await User.findById(req.user.id);
    user.workspaces.push({ name, icon: icon||'📁', color: color||'#a78bfa' });
    await user.save();
    res.json(user.workspaces);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/auth/workspace/active
router.put('/workspace/active', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { activeWorkspace: req.body.workspaceId }, { new: true }).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/auth/workspace/:id
router.delete('/workspace/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.workspaces = user.workspaces.filter(w => w.id !== req.params.id);
    if (user.activeWorkspace === req.params.id) user.activeWorkspace = null;
    await user.save();
    // Also delete tasks in that workspace
    await Task.deleteMany({ user: req.user.id, workspace: req.params.id });
    res.json({ message: 'Workspace deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/auth/account — delete entire account
router.delete('/account', auth, async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user.id);
    if (!(await user.comparePassword(password))) return res.status(400).json({ message: 'Incorrect password' });
    await Task.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: 'Account deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/auth/weekly-goal
router.post('/weekly-goal', auth, async (req, res) => {
  try {
    const { target } = req.body;
    const user = await User.findById(req.user.id);
    const mon = new Date(); mon.setDate(mon.getDate() - mon.getDay() + 1); mon.setHours(0,0,0,0);
    const existing = user.weeklyGoals.find(g => new Date(g.weekStart).toDateString() === mon.toDateString());
    if (existing) existing.target = target;
    else user.weeklyGoals.push({ weekStart: mon, target });
    await user.save();
    res.json(user.weeklyGoals);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

function sanitize(u) {
  return { id: u._id, name: u.name, email: u.email, phone: u.phone, theme: u.theme,
    emailReminders: u.emailReminders, streak: u.streak, longestStreak: u.longestStreak,
    xp: u.xp, level: u.level, achievements: u.achievements, workspaces: u.workspaces,
    activeWorkspace: u.activeWorkspace, weeklyGoals: u.weeklyGoals,
    telegramChatId: u.telegramChatId, telegramReminders: u.telegramReminders };
}

module.exports = router;
