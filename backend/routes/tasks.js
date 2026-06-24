const express = require('express');
const router  = express.Router();
const Task    = require('../models/Task');
const User    = require('../models/User');
const auth    = require('../middleware/auth');

const XP_MAP = { high: 30, medium: 20, low: 10 };

async function checkAchievements(user, allTasks) {
  const newAch = [];
  const existing  = user.achievements.map(a => a.id);
  const completed = allTasks.filter(t => t.completed);
  const checks = [
    { id:'first_task',     name:'First Step',     icon:'🏆', desc:'Complete your first task',           cond: completed.length >= 1  },
    { id:'ten_tasks',      name:'Getting Going',  icon:'⚡', desc:'Complete 10 tasks',                  cond: completed.length >= 10 },
    { id:'fifty_tasks',    name:'Taskmaster',     icon:'💪', desc:'Complete 50 tasks',                  cond: completed.length >= 50 },
    { id:'streak_7',       name:'On Fire',        icon:'🔥', desc:'7-day streak',                       cond: user.streak >= 7  },
    { id:'streak_30',      name:'Unstoppable',    icon:'🌟', desc:'30-day streak',                      cond: user.streak >= 30 },
    { id:'level_5',        name:'Rising Star',    icon:'🌙', desc:'Reach level 5',                      cond: user.level >= 5  },
    { id:'level_10',       name:'Legend',         icon:'👑', desc:'Reach level 10',                     cond: user.level >= 10 },
    { id:'all_categories', name:'Jack of All',    icon:'🎯', desc:'Complete tasks in all 5 categories', cond: new Set(completed.map(t=>t.category)).size >= 5 },
  ];
  for (const c of checks) {
    if (c.cond && !existing.includes(c.id)) {
      user.achievements.push({ id:c.id, name:c.name, icon:c.icon, description:c.desc });
      newAch.push(c);
    }
  }
  if (newAch.length) await user.save();
  return newAch;
}

// ─────────────────────────────────────────────────────────────────
// IMPORTANT: ALL named/static routes MUST come before /:id routes
// otherwise Express matches /:id first with id = "kanban" etc.
// ─────────────────────────────────────────────────────────────────

// GET /api/tasks
router.get('/', auth, async (req, res) => {
  try {
    const { category, priority, completed, overdue, search, date, status, workspace } = req.query;
    const filter = { user: req.user.id, isTemplate: { $ne: true } };
    if (workspace) filter.workspace = workspace;
    if (category && category !== 'All') filter.category = category;
    if (priority  && priority  !== 'All') filter.priority  = priority;
    if (status    && status    !== 'All') filter.status    = status;
    if (completed !== undefined && completed !== 'all') filter.completed = completed === 'true';
    if (overdue === 'true') { filter.completed = false; filter.dueDate = { $lt: new Date() }; }
    if (date) {
      const s = new Date(date); s.setHours(0,0,0,0);
      const e = new Date(date); e.setHours(23,59,59,999);
      filter.dueDate = { $gte: s, $lte: e };
    }
    if (search) filter.$or = [
      { title:       { $regex: search, $options:'i' } },
      { description: { $regex: search, $options:'i' } },
      { tags:        { $in: [new RegExp(search,'i')] } }
    ];
    const tasks = await Task.find(filter)
      .populate('dependsOn','title completed')
      .sort({ priority:1, dueDate:1, createdAt:-1 });
    const overdueIds = tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).map(t => t._id);
    if (overdueIds.length) await Task.updateMany({ _id:{ $in:overdueIds } }, { deadlineMissed:true });
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/kanban  ← must be BEFORE /:id
router.get('/kanban', auth, async (req, res) => {
  try {
    const { workspace } = req.query;
    const filter = { user: req.user.id, isTemplate: { $ne: true } };
    if (workspace) filter.workspace = workspace;
    const tasks = await Task.find(filter)
      .populate('dependsOn','title completed')
      .sort({ priority:1, createdAt:-1 });
    res.json({
      todo:       tasks.filter(t => t.status === 'todo'       && !t.completed),
      inprogress: tasks.filter(t => t.status === 'inprogress' && !t.completed),
      done:       tasks.filter(t => t.completed || t.status === 'done'),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/eisenhower  ← must be BEFORE /:id
router.get('/eisenhower', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id, completed: false, isTemplate: { $ne: true } });
    const now  = new Date();
    const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000); // within 48h = urgent
    res.json({
      do_now:    tasks.filter(t => t.priority === 'high'   &&  t.dueDate && new Date(t.dueDate) <= soon),
      schedule:  tasks.filter(t => t.priority === 'high'   && (!t.dueDate || new Date(t.dueDate) >  soon)),
      delegate:  tasks.filter(t => t.priority === 'medium' &&  t.dueDate && new Date(t.dueDate) <= soon),
      eliminate: tasks.filter(t => t.priority === 'low'    && (!t.dueDate || new Date(t.dueDate) >  soon)),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/calendar  ← must be BEFORE /:id
router.get('/calendar', auth, async (req, res) => {
  try {
    const { start, end } = req.query;
    const tasks = await Task.find({
      user: req.user.id, isTemplate: { $ne: true },
      dueDate: { $gte: new Date(start), $lte: new Date(end) }
    });
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/templates  ← must be BEFORE /:id
router.get('/templates', auth, async (req, res) => {
  try {
    const templates = await Task.find({ user: req.user.id, isTemplate: true });
    res.json(templates);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/productivity-score  ← must be BEFORE /:id
router.get('/productivity-score', auth, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
    const PomodoroSession = require('../models/PomodoroSession');
    const [todayDone, todayTotal, pomToday] = await Promise.all([
      Task.countDocuments({ user:req.user.id, completed:true, completedAt:{ $gte:today, $lt:tomorrow } }),
      Task.countDocuments({ user:req.user.id, isTemplate:{ $ne:true } }),
      PomodoroSession.countDocuments({ user:req.user.id, type:'focus', completedAt:{ $gte:today } })
    ]);
    const user = await User.findById(req.user.id);
    const taskScore     = todayTotal > 0 ? Math.round((todayDone / Math.min(todayTotal,10)) * 40) : 0;
    const streakScore   = Math.min((user.streak||0) * 2, 30);
    const pomodoroScore = Math.min(pomToday * 5, 20);
    const xpScore       = Math.min(Math.floor((user.xp||0) / 10), 10);
    const total         = Math.min(taskScore + streakScore + pomodoroScore + xpScore, 100);
    const weeklyScores  = [];
    for (let i = 6; i >= 0; i--) {
      const d  = new Date(); d.setDate(d.getDate()-i); d.setHours(0,0,0,0);
      const nd = new Date(d); nd.setDate(nd.getDate()+1);
      const done = await Task.countDocuments({ user:req.user.id, completed:true, completedAt:{ $gte:d, $lt:nd } });
      weeklyScores.push({ day: d.toLocaleDateString('en',{weekday:'short'}), score: Math.min(done*10,100) });
    }
    res.json({ total, taskScore, streakScore, pomodoroScore, xpScore, weeklyScores });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/export/json  ← must be BEFORE /:id
router.get('/export/json', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id, isTemplate:{ $ne:true } });
    res.setHeader('Content-Disposition','attachment; filename=taskflow-export.json');
    res.json({ exportedAt: new Date(), tasks });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/tasks/export/csv  ← must be BEFORE /:id
router.get('/export/csv', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id, isTemplate:{ $ne:true } });
    const header = 'Title,Category,Priority,Status,Completed,DueDate,TotalTimeMinutes,Tags\n';
    const rows   = tasks.map(t =>
      `"${t.title}","${t.category}","${t.priority}","${t.status}","${t.completed}","${t.dueDate||''}","${t.totalTimeMinutes||0}","${(t.tags||[]).join(';')}"`
    ).join('\n');
    res.setHeader('Content-Disposition','attachment; filename=taskflow-tasks.csv');
    res.setHeader('Content-Type','text/csv');
    res.send(header + rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/tasks/completed/all  ← must be BEFORE /:id
router.delete('/completed/all', auth, async (req, res) => {
  try {
    await Task.deleteMany({ user: req.user.id, completed:true, isTemplate:{ $ne:true } });
    res.json({ message: 'Cleared' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/tasks  ← before /:id
router.post('/', auth, async (req, res) => {
  try {
    const body     = { ...req.body, user: req.user.id };
    body.xpReward  = XP_MAP[body.priority] || 10;
    const task     = await Task.create(body);
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/tasks/from-template/:id  ← before /:id
router.post('/from-template/:id', auth, async (req, res) => {
  try {
    const tpl = await Task.findOne({ _id:req.params.id, user:req.user.id, isTemplate:true });
    if (!tpl) return res.status(404).json({ message:'Template not found' });
    const { _id, isTemplate, templateName, createdAt, updatedAt, ...data } = tpl.toObject();
    const task = await Task.create({ ...data, user:req.user.id, isTemplate:false, completed:false, completedAt:null, status:'todo' });
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/tasks/reorder  ← before /:id
router.put('/reorder', auth, async (req, res) => {
  try {
    const { updates } = req.body;
    await Promise.all(updates.map(u =>
      Task.findOneAndUpdate({ _id:u.id, user:req.user.id }, { status:u.status, kanbanOrder:u.kanbanOrder })
    ));
    res.json({ message:'Reordered' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ─────────────────────────────────────────────────────────────────
// PARAM ROUTES — these must come AFTER all named routes above
// ─────────────────────────────────────────────────────────────────

// GET /api/tasks/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id })
      .populate('dependsOn','title completed');
    if (!task) return res.status(404).json({ message:'Task not found' });
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/tasks/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id });
    if (!task) return res.status(404).json({ message:'Task not found' });
    const updates = { ...req.body };
    let newAchievements = [];
    if (updates.completed === true && !task.completed) {
      updates.completedAt = new Date();
      updates.status      = 'done';
      const user  = await User.findById(req.user.id);
      const xpGain = task.xpReward || XP_MAP[task.priority] || 10;
      user.xp += xpGain;
      while (user.xp >= user.level * 100) { user.xp -= user.level * 100; user.level += 1; }
      await user.save();
      const allTasks = await Task.find({ user:req.user.id, isTemplate:{ $ne:true } });
      newAchievements = await checkAchievements(user, allTasks);
    }
    if (updates.completed === false) { updates.completedAt = null; updates.status = 'todo'; }
    const updated = await Task.findByIdAndUpdate(req.params.id, updates, { new:true })
      .populate('dependsOn','title completed');
    res.json({ task: updated, newAchievements });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/tasks/:id/subtask/:sid
router.put('/:id/subtask/:sid', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id });
    if (!task) return res.status(404).json({ message:'Task not found' });
    const sub = task.subtasks.id(req.params.sid);
    if (!sub)  return res.status(404).json({ message:'Subtask not found' });
    sub.completed  = !sub.completed;
    sub.completedAt = sub.completed ? new Date() : null;
    await task.save();
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/tasks/:id/timer/start
router.put('/:id/timer/start', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id:req.params.id, user:req.user.id },
      { activeTimerStart: new Date(), status:'inprogress' },
      { new:true }
    );
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/tasks/:id/timer/stop
router.put('/:id/timer/stop', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id });
    if (!task || !task.activeTimerStart) return res.status(400).json({ message:'Timer not running' });
    const start = new Date(task.activeTimerStart);
    const end   = new Date();
    const mins  = Math.round((end - start) / 60000);
    task.timeLogs.push({ startTime:start, endTime:end, durationMinutes:mins });
    task.totalTimeMinutes  = (task.totalTimeMinutes || 0) + mins;
    task.activeTimerStart  = null;
    await task.save();
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/tasks/:id/comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id });
    if (!task) return res.status(404).json({ message:'Task not found' });
    task.comments.push({ text: req.body.text });
    await task.save();
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/tasks/:id/comment/:cid
router.delete('/:id/comment/:cid', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id:req.params.id, user:req.user.id });
    if (!task) return res.status(404).json({ message:'Task not found' });
    task.comments.pull({ _id: req.params.cid });
    await task.save();
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/tasks/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id:req.params.id, user:req.user.id });
    res.json({ message:'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
