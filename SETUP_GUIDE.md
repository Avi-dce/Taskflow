# ⚡ TaskFlow v2.0 — Complete Setup Guide
## Full-Featured MERN Stack Productivity App

---

## 📁 COMPLETE PROJECT STRUCTURE

```
taskflow/
├── backend/
│   ├── middleware/
│   │   └── auth.js                  ← JWT verification
│   ├── models/
│   │   ├── User.js                  ← User + XP + achievements + workspaces
│   │   ├── Task.js                  ← Tasks + subtasks + comments + timelogs
│   │   ├── Habit.js                 ← Habits + streak tracking
│   │   ├── PomodoroSession.js       ← Focus sessions
│   │   ├── TimeLog.js               ← Time tracking logs
│   │   └── Template.js              ← Task templates
│   ├── routes/
│   │   ├── auth.js                  ← Register, Login, Profile, Export, Delete
│   │   ├── tasks.js                 ← CRUD + Kanban + Eisenhower + Timer + Comments
│   │   ├── habits.js                ← Habit CRUD + streak log
│   │   ├── pomodoro.js              ← Session log + stats
│   │   ├── dashboard.js             ← Stats + charts + heatmap + patterns
│   │   ├── gamification.js          ← XP + levels + leaderboard
│   │   ├── timelogs.js              ← Time tracking summary
│   │   └── templates.js             ← Template CRUD + use
│   ├── .env                         ← Your secrets (never commit this!)
│   ├── .env.example                 ← Template for .env
│   ├── package.json
│   └── server.js                    ← Express + cron jobs + email + Telegram
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.jsx                  ← ALL frontend (2100+ lines, all features)
    │   └── index.js
    └── package.json
```

---

## ✅ FILES CHANGED FROM v1.0

| File | Change |
|------|--------|
| `backend/models/User.js` | Added XP, level, achievements, workspaces, Telegram, theme |
| `backend/models/Task.js` | Added comments, timelogs, dependencies, status, workspace |
| `backend/models/TimeLog.js` | **NEW** — time tracking logs |
| `backend/models/Template.js` | **NEW** — task templates |
| `backend/routes/auth.js` | Added export, delete account, workspaces, achievements |
| `backend/routes/tasks.js` | Added Kanban, Eisenhower, timer start/stop, comments, dependencies |
| `backend/routes/habits.js` | Improved streak calculation |
| `backend/routes/pomodoro.js` | Added weekly stats |
| `backend/routes/dashboard.js` | Added heatmap, patterns, weekly report, achievements |
| `backend/routes/gamification.js` | **NEW** — XP profile + leaderboard |
| `backend/routes/timelogs.js` | **NEW** — time summary by category |
| `backend/routes/templates.js` | **NEW** — template CRUD |
| `backend/server.js` | Added Telegram bot, all new routes, weekly cron |
| `backend/package.json` | Added node-telegram-bot-api, axios |
| `frontend/src/App.jsx` | **COMPLETE REWRITE** — all new features |
| `frontend/package.json` | Added chrono-node, compromise |

---

## 🛠️ STEP 1 — Install Required Software

### Node.js (if not already installed)
1. Go to https://nodejs.org → Download LTS version
2. Install → verify: `node --version` and `npm --version`

### MongoDB Compass (Local Database)
1. Go to https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server (MSI for Windows)
3. Install — check ✅ "Install as a Service" and ✅ "Install MongoDB Compass"
4. MongoDB starts automatically with Windows

---

## 🔧 STEP 2 — Backend Setup

### 2A. Navigate to backend folder
```bash
cd path/to/taskflow/backend
```

### 2B. Install ALL new dependencies
```bash
npm install
```
This installs: express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv,
node-cron, nodemailer, node-telegram-bot-api, axios, nodemon

### 2C. Create your .env file
Copy `.env.example` to `.env` and fill in your values:

```env
# MongoDB (local Compass)
MONGODB_URI=mongodb://localhost:27017/taskflow

# JWT Secret — make this long and random
JWT_SECRET=taskflow_super_secret_key_change_this_2024_xyz_abc_123

# Gmail App Password (NOT your real Gmail password)
EMAIL_USER=your.gmail@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Port
PORT=5000

# Telegram Bot Token (optional — leave blank to disable)
TELEGRAM_BOT_TOKEN=
```

### 2D. Start backend
```bash
npm run dev
```
You should see:
```
🚀 Server running on port 5000
✅ MongoDB Connected
✅ Telegram Bot started   ← only if token is set
```

---

## ⚛️ STEP 3 — Frontend Setup

### 3A. Navigate to frontend folder
```bash
cd path/to/taskflow/frontend
```

### 3B. Install dependencies
```bash
npm install
```

### 3C. Start frontend
```bash
npm start
```
Opens at: **http://localhost:3000**

---

## 📱 STEP 4 — Telegram Bot Setup (FREE — Optional)

Telegram is 100% free with no limits. Great replacement for WhatsApp.

### 4A. Create a bot
1. Open Telegram → search **@BotFather**
2. Send: `/newbot`
3. Give it a name: `TaskFlow Reminder`
4. Give it a username: `taskflow_yourname_bot`
5. Copy the token it gives you: `123456789:ABCdef...`

### 4B. Add token to .env
```env
TELEGRAM_BOT_TOKEN=123456789:ABCdef...
```
Restart backend: `npm run dev`

### 4C. Link your Telegram
1. Open your bot in Telegram → click **Start** or send `/start`
2. Bot replies with your **Chat ID** (e.g. `987654321`)
3. In TaskFlow → **Settings** → paste Chat ID → enable Telegram reminders → Save

### 4D. Telegram commands
- `/start` — get your Chat ID
- `/tasks` — see all pending tasks
- `DONE <task name>` — mark a task complete

---

## 📧 STEP 5 — Gmail App Password Setup

1. Go to https://myaccount.google.com/security
2. Enable **2-Step Verification**
3. Go to https://myaccount.google.com/apppasswords
4. App: Mail, Device: Windows Computer → Generate
5. Copy the 16-character password → put in `EMAIL_PASS` in `.env`

---

## 🌐 STEP 6 — Host for FREE Online

### Backend → Render.com
1. Push backend to GitHub (separate repo)
2. Go to https://render.com → New Web Service
3. Connect GitHub → select backend repo
4. Settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add Environment Variables (same as .env)
6. For MONGODB_URI → use MongoDB Atlas free tier instead of localhost

### Frontend → Vercel.com
1. In `frontend/src/App.jsx` line 4 — change:
   ```js
const BASE = `${process.env.REACT_APP_API_URL}/api`;   ```
   to:
   ```js
   const BASE = "https://your-render-app.onrender.com/api";
   ```
2. Push frontend to GitHub → import to Vercel
3. Framework: Create React App → Deploy

### MongoDB Atlas (for hosting)
1. https://cloud.mongodb.com → Free M0 tier
2. Get connection string → replace localhost URI in Render env vars

---

## 🆕 ALL NEW FEATURES IN v2.0

| # | Feature | Where |
|---|---------|-------|
| 1 | AI Natural Language Input | Tasks page — type "Call dentist tomorrow 3pm" |
| 2 | Voice Input | Tasks page — mic button |
| 3 | Dark / Light Mode | Sidebar toggle + Settings |
| 4 | Task Time Tracking | Start/stop timer on any task |
| 5 | Time Analytics by Category | Time Tracker page — bar chart |
| 6 | Kanban Board | Drag & drop between Todo/In Progress/Done |
| 7 | Eisenhower Matrix | Auto-sorts tasks into 4 urgency quadrants |
| 8 | Task Comments | Per-task comment thread |
| 9 | Task Dependencies | Mark tasks as blocked by others |
| 10 | XP & Level System | Earn XP completing tasks, level up |
| 11 | Achievements / Badges | 10 unlockable achievements |
| 12 | Weekly Challenge | Set weekly task goal + progress bar |
| 13 | Leaderboard | See top users by XP/level |
| 14 | Task Templates | Save & reuse task structures |
| 15 | Weekly Review Page | Reschedule incomplete tasks + reflection |
| 16 | Overdue Pattern Detection | Dashboard shows which categories you miss most |
| 17 | Category Time Analytics | Pie/bar breakdown of time spent |
| 18 | Productivity Score | Daily 0–100 score |
| 19 | Weekly Stats Report | This week vs last week comparison |
| 20 | Workspaces | Personal / Work / Custom workspaces |
| 21 | Telegram Bot | /tasks, DONE command, morning reminders |
| 22 | Data Export | Download all your data as JSON |
| 23 | Account Deletion | One-click data wipe (GDPR) |
| 24 | Task Status | Todo → In Progress → Done |
| 25 | Habit 7-day Grid | Visual log of last 7 days |
| 26 | Focus Mode Pomodoro | Task-linked focus sessions with stats |
| 27 | Dependency Warnings | "Blocked by: Task X" visual badge |

---

## ❓ COMMON ERRORS & FIXES

### "Cannot find module 'node-telegram-bot-api'"
```bash
cd backend && npm install node-telegram-bot-api
```

### MongoDB not connecting
```bash
# Check if MongoDB service is running (Windows)
net start MongoDB
# Or restart it:
net stop MongoDB && net start MongoDB
```

### Port 5000 already in use
Change `PORT=5001` in `.env` and update `BASE` in `App.jsx` to port 5001.

### "TypeError: Cannot read properties of null"
Make sure backend is running before starting frontend.

### Telegram bot not responding
- Make sure `TELEGRAM_BOT_TOKEN` is set correctly in `.env`
- Restart backend after adding the token
- Send `/start` to your bot first

### Email not sending
- Use Gmail App Password (not real password)
- Make sure 2-Step Verification is ON
- Check spam folder for first emails

---

## 🔒 SECURITY NOTES

- Never commit `.env` to GitHub — add it to `.gitignore`
- Use a strong random `JWT_SECRET`
- Keep MongoDB Atlas IP whitelist updated when hosting

---

*TaskFlow v2.0 — Built with MongoDB + Express + React + Node.js*
*Email via Nodemailer + Gmail | Telegram via node-telegram-bot-api*
*Scheduled jobs via node-cron | XP system + Gamification built-in*
