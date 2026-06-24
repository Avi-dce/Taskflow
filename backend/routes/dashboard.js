const express = require('express');
const router  = express.Router();
const Task    = require('../models/Task');
const Habit   = require('../models/Habit');
const User    = require('../models/User');
const auth    = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const uid      = req.user.id;
    const today    = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);

    const [total, completed, pending, overdue, todayDone, todayTotal] = await Promise.all([
      Task.countDocuments({ user:uid, isTemplate:{ $ne:true } }),
      Task.countDocuments({ user:uid, completed:true }),
      Task.countDocuments({ user:uid, completed:false }),
      Task.countDocuments({ user:uid, completed:false, dueDate:{ $lt:new Date() } }),
      Task.countDocuments({ user:uid, completed:true, completedAt:{ $gte:today, $lt:tomorrow } }),
      Task.countDocuments({ user:uid, isTemplate:{ $ne:true }, createdAt:{ $lt:tomorrow } }),
    ]);

    let PomodoroSession;
    try { PomodoroSession = require('../models/PomodoroSession'); } catch(e) {}
    const pomToday = PomodoroSession
      ? await PomodoroSession.countDocuments({ user:uid, type:'focus', completedAt:{ $gte:today } })
      : 0;

    const user  = await User.findById(uid);
    const xpNeeded = (user.level||1) * 100;

    const productivityScore = Math.min(100,
      (todayDone  * 10) +
      ((user.streak||0) * 2) +
      (pomToday   * 5) +
      (pending === 0 && total > 0 ? 20 : 0)
    );

    res.json({
      totalTasks: total, completedTasks: completed, pendingTasks: pending, overdueTasks: overdue,
      todayCompleted: todayDone, todayTotal,
      completionRate: total > 0 ? Math.round((completed/total)*100) : 0,
      todayRate:      todayTotal > 0 ? Math.round((todayDone/todayTotal)*100) : 0,
      pomodoroToday:  pomToday,
      productivityScore,
      xp: user.xp||0, level: user.level||1, xpNeeded,
      streak: user.streak||0, longestStreak: user.longestStreak||0,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/dashboard/weekly-chart
router.get('/weekly-chart', auth, async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d  = new Date(); d.setDate(d.getDate()-i); d.setHours(0,0,0,0);
      const nd = new Date(d); nd.setDate(nd.getDate()+1);
      const [done, total] = await Promise.all([
        Task.countDocuments({ user:req.user.id, completed:true, completedAt:{ $gte:d, $lt:nd } }),
        Task.countDocuments({ user:req.user.id, isTemplate:{ $ne:true }, createdAt:{ $lte:nd } }),
      ]);
      days.push({ date:d.toISOString().split('T')[0], day:d.toLocaleDateString('en',{weekday:'short'}), completed:done, total });
    }
    res.json(days);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/dashboard/achievements
router.get('/achievements', auth, async (req, res) => {
  try {
    const ALL_ACHIEVEMENTS = [
      { id:'first_task',     name:'First Step',    icon:'🏆', description:'Complete your first task'            },
      { id:'ten_tasks',      name:'Getting Going', icon:'⚡', description:'Complete 10 tasks'                   },
      { id:'fifty_tasks',    name:'Taskmaster',    icon:'💪', description:'Complete 50 tasks'                   },
      { id:'streak_7',       name:'On Fire',       icon:'🔥', description:'7-day streak'                        },
      { id:'streak_30',      name:'Unstoppable',   icon:'🌟', description:'30-day streak'                       },
      { id:'level_5',        name:'Rising Star',   icon:'🌙', description:'Reach level 5'                       },
      { id:'level_10',       name:'Legend',        icon:'👑', description:'Reach level 10'                      },
      { id:'all_categories', name:'Jack of All',   icon:'🎯', description:'Complete tasks in all 5 categories'  },
    ];
    const user   = await User.findById(req.user.id);
    const earned = user.achievements.map(a => a.id);
    const result = ALL_ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked:   earned.includes(a.id),
      unlockedAt: user.achievements.find(ua => ua.id === a.id)?.unlockedAt || null,
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/dashboard/overdue-patterns
router.get('/overdue-patterns', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user:req.user.id, isTemplate:{ $ne:true } });
    const stats = {};
    for (const t of tasks) {
      if (!stats[t.category]) stats[t.category] = { total:0, overdue:0 };
      stats[t.category].total++;
      if (t.deadlineMissed || (!t.completed && t.dueDate && new Date(t.dueDate) < new Date())) {
        stats[t.category].overdue++;
      }
    }
    const patterns = Object.entries(stats)
      .map(([category, s]) => ({
        category,
        count:      s.overdue,
        percentage: s.total > 0 ? Math.round((s.overdue/s.total)*100) : 0,
      }))
      .filter(p => p.count > 0)
      .sort((a,b) => b.percentage - a.percentage);
    res.json(patterns);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/dashboard/weekly-report
router.get('/weekly-report', auth, async (req, res) => {
  try {
    const now       = new Date(); now.setHours(0,0,0,0);
    const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay());
    const lastStart = new Date(weekStart); lastStart.setDate(lastStart.getDate()-7);

    let PomodoroSession;
    try { PomodoroSession = require('../models/PomodoroSession'); } catch(e) {}

    const [thisWeek, lastWeek] = await Promise.all([
      Task.countDocuments({ user:req.user.id, completed:true, completedAt:{ $gte:weekStart } }),
      Task.countDocuments({ user:req.user.id, completed:true, completedAt:{ $gte:lastStart, $lt:weekStart } }),
    ]);

    let focusMinutesThisWeek = 0;
    if (PomodoroSession) {
      const pom = await PomodoroSession.aggregate([
        { $match:{ user:req.user.id, type:'focus', completedAt:{ $gte:weekStart } } },
        { $group:{ _id:null, total:{ $sum:'$duration' } } }
      ]);
      focusMinutesThisWeek = pom[0]?.total || 0;
    }

    const user = await User.findById(req.user.id);
    const currentGoal = (user.weeklyGoals||[]).find(g => {
      if (!g.weekStart) return false;
      const ws = new Date(g.weekStart); ws.setHours(0,0,0,0);
      return ws.getTime() === weekStart.getTime();
    });

    res.json({
      thisWeekCompleted:    thisWeek,
      lastWeekCompleted:    lastWeek,
      focusMinutesThisWeek,
      weeklyGoal:           currentGoal || null,
      improvement:          lastWeek > 0 ? Math.round(((thisWeek-lastWeek)/lastWeek)*100) : 0,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/dashboard/heatmap
router.get('/heatmap', auth, async (req, res) => {
  try {
    const yearAgo = new Date(); yearAgo.setFullYear(yearAgo.getFullYear()-1);
    const tasks   = await Task.find({ user:req.user.id, completed:true, completedAt:{ $gte:yearAgo }, isTemplate:{ $ne:true } });
    const map     = {};
    for (const t of tasks) {
      const d = new Date(t.completedAt).toISOString().split('T')[0];
      map[d]  = (map[d] || 0) + 1;
    }
    res.json(map);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/dashboard/weekly-goal
router.post('/weekly-goal', auth, async (req, res) => {
  try {
    const { target } = req.body;
    const user       = await User.findById(req.user.id);
    const now        = new Date(); now.setHours(0,0,0,0);
    const weekStart  = new Date(now); weekStart.setDate(now.getDate()-now.getDay());

    const existing = (user.weeklyGoals||[]).find(g => {
      if (!g.weekStart) return false;
      const ws = new Date(g.weekStart); ws.setHours(0,0,0,0);
      return ws.getTime() === weekStart.getTime();
    });

    if (existing) {
      existing.target = target;
    } else {
      if (!user.weeklyGoals) user.weeklyGoals = [];
      user.weeklyGoals.push({ weekStart, target, completed:0 });
    }
    await user.save();
    res.json(user.weeklyGoals);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
