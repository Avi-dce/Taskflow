const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const nodemailer = require('nodemailer');

dotenv.config();
const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow', {
  useNewUrlParser: true, useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB Connected'))
  .catch(err => { console.error('❌ MongoDB Error:', err.message); process.exit(1); });

// ── Routes ───────────────────────────────────────────────────────
app.use('/api/auth',           require('./routes/auth'));
app.use('/api/tasks',          require('./routes/tasks'));
app.use('/api/habits',         require('./routes/habits'));
app.use('/api/pomodoro',       require('./routes/pomodoro'));
app.use('/api/dashboard',      require('./routes/dashboard'));
app.use('/api/gamification',   require('./routes/gamification'));
app.use('/api/timelogs',       require('./routes/timelogs'));
app.use('/api/templates',      require('./routes/templates'));

// ── Email Transporter ────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// ── Telegram Bot (optional) ──────────────────────────────────────
let telegramBot = null;
if (process.env.TELEGRAM_BOT_TOKEN) {
  try {
    const TelegramBot = require('node-telegram-bot-api');
    telegramBot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

    telegramBot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id;
      await telegramBot.sendMessage(chatId,
        `👋 Welcome to TaskFlow Bot!\n\nYour Chat ID is: \`${chatId}\`\n\nCopy this ID and paste it in TaskFlow Settings → Telegram Chat ID to receive reminders here!`,
        { parse_mode: 'Markdown' }
      );
    });

    telegramBot.onText(/DONE (.+)/, async (msg, match) => {
      const chatId = msg.chat.id.toString();
      const User = require('./models/User');
      const Task = require('./models/Task');
      const user = await User.findOne({ telegramChatId: chatId });
      if (!user) return telegramBot.sendMessage(chatId, '❌ Not linked. Set your Chat ID in TaskFlow settings.');
      const title = match[1];
      const task = await Task.findOneAndUpdate(
        { user: user._id, completed: false, title: { $regex: title, $options: 'i' } },
        { completed: true, completedAt: new Date() }, { new: true }
      );
      telegramBot.sendMessage(chatId, task ? `✅ Marked done: *${task.title}*` : `❌ Task not found: "${title}"`, { parse_mode: 'Markdown' });
    });

    telegramBot.onText(/\/tasks/, async (msg) => {
      const chatId = msg.chat.id.toString();
      const User = require('./models/User');
      const Task = require('./models/Task');
      const user = await User.findOne({ telegramChatId: chatId });
      if (!user) return telegramBot.sendMessage(chatId, '❌ Not linked. Set your Chat ID in TaskFlow settings.');
      const tasks = await Task.find({ user: user._id, completed: false }).limit(10);
      if (!tasks.length) return telegramBot.sendMessage(chatId, '🎉 All tasks complete!');
      const msg2 = tasks.map((t,i) => `${i+1}. ${t.priority==='high'?'🔴':t.priority==='medium'?'🟡':'🟢'} ${t.title}`).join('\n');
      telegramBot.sendMessage(chatId, `📋 *Pending Tasks:*\n\n${msg2}\n\nReply: \`DONE <task name>\` to mark complete`, { parse_mode: 'Markdown' });
    });

    console.log('✅ Telegram Bot started');
  } catch (e) { console.log('⚠️  Telegram Bot not started:', e.message); }
}

// ── HELPER: Send email reminder ───────────────────────────────────
async function sendEmailReminder(user, task) {
  const mins = task.reminderIntervalMinutes;
  const label = mins < 60 ? `every ${mins} min${mins>1?'s':''}` : mins===60 ? 'every 1 hour' : `every ${mins/60} hours`;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
  await transporter.sendMail({
    from: `"TaskFlow ⚡" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `⏰ Reminder (${label}): "${task.title}"`,
    html: `<div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:auto;background:#0f0f23;color:#e0e0ff;padding:30px;border-radius:16px;">
      <h2 style="color:#a78bfa;">⚡ TaskFlow Reminder</h2>
      <p style="color:#6b6b8a;">Repeats <strong style="color:#a78bfa;">${label}</strong> until complete.</p>
      <div style="background:#1e1e3a;border-left:4px solid ${task.priority==='high'?'#ef4444':task.priority==='medium'?'#f59e0b':'#22c55e'};border-radius:0 12px 12px 0;padding:16px;margin:16px 0;">
        <div style="font-size:17px;font-weight:700;">${task.title}</div>
        ${task.description?`<p style="color:#94a3b8;font-size:13px;">${task.description}</p>`:''}
        <div style="font-size:12px;color:#6b6b8a;margin-top:8px;">📁 ${task.category} · ${task.priority} priority${task.dueDate?` · 📅 ${isOverdue?'⚠️ OVERDUE ':''}${new Date(task.dueDate).toLocaleString()}`:''}${task.subtasks?.length?` · ✓ ${task.subtasks.filter(s=>s.completed).length}/${task.subtasks.length} subtasks`:''}</div>
      </div>
      <a href="${process.env.FRONTEND_URL||'http://localhost:3000'}" style="display:inline-block;background:linear-gradient(135deg,#a78bfa,#7c3aed);color:white;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;">✅ Mark Complete →</a>
      <p style="color:#2a2a4a;font-size:11px;margin-top:20px;">Hi ${user.name} · Reminders stop when task is completed.</p>
    </div>`
  });
  console.log(`📧 Email → ${user.email} | "${task.title}" | ${label}`);
}

// ── HELPER: Send Telegram reminder ───────────────────────────────
async function sendTelegramReminder(user, task) {
  if (!telegramBot || !user.telegramChatId) return;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
  const text = `⏰ *TaskFlow Reminder*\n\n${task.priority==='high'?'🔴':task.priority==='medium'?'🟡':'🟢'} *${task.title}*\n📁 ${task.category}${task.dueDate?`\n📅 ${isOverdue?'⚠️ OVERDUE · ':''}${new Date(task.dueDate).toLocaleString()}`:''}\n\nReply \`DONE ${task.title}\` to mark complete`;
  await telegramBot.sendMessage(user.telegramChatId, text, { parse_mode: 'Markdown' });
  console.log(`📱 Telegram → ${user.telegramChatId} | "${task.title}"`);
}

// ── MAIN CRON: every minute — smart per-task reminders ──────────
cron.schedule('* * * * *', async () => {
  try {
    const User = require('./models/User');
    const Task = require('./models/Task');
    const now = new Date();
    const nowMin = Math.floor(now.getTime() / 60000);
    const tasks = await Task.find({
      completed: false,
      reminderTime: { $lte: now },
      reminderIntervalMinutes: { $exists: true, $gt: 0 }
    }).populate('user', 'name email emailReminders telegramChatId telegramReminders');

    for (const task of tasks) {
      const user = task.user;
      if (!user) continue;
      const startMin = Math.floor(new Date(task.reminderTime).getTime() / 60000);
      const elapsed = nowMin - startMin;
      if (elapsed >= 0 && elapsed % task.reminderIntervalMinutes === 0) {
        if (user.emailReminders) await sendEmailReminder(user, task).catch(e=>console.error('Email err:',e.message));
        if (user.telegramReminders) await sendTelegramReminder(user, task).catch(e=>console.error('TG err:',e.message));
      }
    }
  } catch (err) { console.error('⚠️ Reminder cron:', err.message); }
});

// ── Morning Summary 8 AM ─────────────────────────────────────────
cron.schedule('0 8 * * *', async () => {
  try {
    const User = require('./models/User');
    const Task = require('./models/Task');
    const users = await User.find({ emailReminders: true });
    for (const user of users) {
      const today = new Date(); today.setHours(0,0,0,0);
      const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
      const pending = await Task.find({ user: user._id, completed: false, $or: [{ dueDate: { $gte: today, $lt: tomorrow } }, { dueDate: null }] });
      if (!pending.length) continue;
      await transporter.sendMail({
        from: `"TaskFlow ☀️" <${process.env.EMAIL_USER}>`, to: user.email,
        subject: `☀️ Good Morning! ${pending.length} tasks today`,
        html: `<div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:auto;background:#0f0f23;color:#e0e0ff;padding:30px;border-radius:16px;">
          <h2 style="color:#fbbf24;">☀️ Good Morning, ${user.name}!</h2>
          ${pending.map(t=>`<div style="background:#1e1e3a;border-left:3px solid ${t.priority==='high'?'#ef4444':t.priority==='medium'?'#f59e0b':'#22c55e'};padding:10px 14px;margin:6px 0;border-radius:0 8px 8px 0;"><b>${t.title}</b><br><span style="font-size:12px;color:#6b6b8a;">${t.category}</span></div>`).join('')}
          <a href="${process.env.FRONTEND_URL||'http://localhost:3000'}" style="display:inline-block;margin-top:16px;background:linear-gradient(135deg,#a78bfa,#7c3aed);color:white;padding:11px 22px;border-radius:10px;text-decoration:none;font-weight:700;">Open TaskFlow →</a>
        </div>`
      }).catch(e=>console.error('Morning email:',e.message));
      if (telegramBot && user.telegramChatId && user.telegramReminders) {
        const text = `☀️ *Good Morning ${user.name}!*\n\n${pending.map((t,i)=>`${i+1}. ${t.priority==='high'?'🔴':t.priority==='medium'?'🟡':'🟢'} ${t.title}`).join('\n')}\n\nUse /tasks to see all`;
        telegramBot.sendMessage(user.telegramChatId, text, {parse_mode:'Markdown'}).catch(()=>{});
      }
    }
  } catch(e){ console.error('Morning cron:',e.message); }
});

// ── Night Summary 10 PM ──────────────────────────────────────────
cron.schedule('0 22 * * *', async () => {
  try {
    const User = require('./models/User');
    const Task = require('./models/Task');
    const users = await User.find({ emailReminders: true });
    for (const user of users) {
      const today = new Date(); today.setHours(0,0,0,0);
      const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
      const [done, total] = await Promise.all([
        Task.countDocuments({ user: user._id, completed: true, completedAt: { $gte: today, $lt: tomorrow } }),
        Task.countDocuments({ user: user._id, createdAt: { $gte: today } })
      ]);
      const pct = total > 0 ? Math.round((done/total)*100) : 0;
      await transporter.sendMail({
        from: `"TaskFlow 🌙" <${process.env.EMAIL_USER}>`, to: user.email,
        subject: `🌙 Daily Summary: ${done}/${total} tasks done (${pct}%)`,
        html: `<div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:auto;background:#0f0f23;color:#e0e0ff;padding:30px;border-radius:16px;text-align:center;">
          <h2 style="color:#a78bfa;">🌙 Daily Summary</h2>
          <div style="background:#1e1e3a;padding:24px;border-radius:12px;margin:16px 0;">
            <div style="font-size:48px;font-weight:800;color:#22c55e;">${done}<span style="color:#4a4a6a;font-size:28px;">/${total}</span></div>
            <div style="background:#2a2a4a;height:14px;border-radius:7px;margin:14px 0;overflow:hidden;">
              <div style="background:linear-gradient(90deg,#a78bfa,#22c55e);width:${pct}%;height:100%;border-radius:7px;"></div>
            </div>
            <div style="color:#a78bfa;font-weight:700;font-size:18px;">${pct}% Complete</div>
          </div>
          <a href="${process.env.FRONTEND_URL||'http://localhost:3000'}" style="background:linear-gradient(135deg,#a78bfa,#7c3aed);color:white;padding:11px 22px;border-radius:10px;text-decoration:none;font-weight:700;">View TaskFlow →</a>
        </div>`
      }).catch(e=>console.error('Night email:',e.message));
    }
  } catch(e){ console.error('Night cron:',e.message); }
});

// ── Weekly challenge reset (every Monday 6 AM) ───────────────────
cron.schedule('0 6 * * 1', async () => {
  try {
    const User = require('./models/User');
    await User.updateMany({}, { $push: { weeklyGoals: { weekStart: new Date(), target: 20, completed: 0 } } });
    console.log('📅 Weekly goals reset');
  } catch(e){ console.error('Weekly goal cron:',e.message); }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
