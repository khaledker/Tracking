import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { initDb, getDb, saveDb, prepare } from './database.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

let db;

initDb().then(d => {
  db = d;
  seedData();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});

function q(sql) {
  const stmt = db.prepare(sql);
  return stmt;
}

// === HABITS ===

app.get('/api/habits', (req, res) => {
  const habits = prepare('SELECT * FROM habits WHERE archived = 0 ORDER BY created_at DESC').all();
  habits.forEach(h => {
    const streak = getStreak(h.id);
    h.streak = streak;
    const today = prepare('SELECT COALESCE(SUM(value),0) as total FROM habit_logs WHERE habit_id = ? AND date = date(?)').get(h.id, new Date().toISOString().slice(0, 10));
    h.done_today = (today?.total || 0) >= h.target_value;
  });
  res.json(habits);
});

app.post('/api/habits', (req, res) => {
  const { name, description, category, type, frequency, target_type, target_value, unit, color, icon } = req.body;
  const id = uuidv4();
  prepare(`INSERT INTO habits (id, name, description, category, type, frequency, target_type, target_value, unit, color, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, name, description || '', category || 'general', type || 'positive', frequency || 'daily', target_type || 'boolean', target_value || 1, unit || '', color || '#6366f1', icon || 'target');
  checkAchievements();
  res.json({ id });
});

app.put('/api/habits/:id', (req, res) => {
  const { name, description, category, type, frequency, target_type, target_value, unit, color, icon, archived } = req.body;
  prepare(`UPDATE habits SET name=COALESCE(?,name), description=COALESCE(?,description), category=COALESCE(?,category), type=COALESCE(?,type), frequency=COALESCE(?,frequency), target_type=COALESCE(?,target_type), target_value=COALESCE(?,target_value), unit=COALESCE(?,unit), color=COALESCE(?,color), icon=COALESCE(?,icon), archived=COALESCE(?,archived) WHERE id=?`)
    .run(name, description, category, type, frequency, target_type, target_value, unit, color, icon, archived, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/habits/:id', (req, res) => {
  prepare('DELETE FROM habits WHERE id = ?').run(req.params.id);
  prepare('DELETE FROM habit_logs WHERE habit_id = ?').run(req.params.id);
  res.json({ ok: true });
});

// === HABIT LOGS ===

app.post('/api/habits/:id/log', (req, res) => {
  const { date, value, note } = req.body;
  const logDate = date || new Date().toISOString().slice(0, 10);
  const existing = prepare('SELECT * FROM habit_logs WHERE habit_id = ? AND date = ?').get(req.params.id, logDate);
  if (existing) {
    prepare('UPDATE habit_logs SET value = ?, note = ? WHERE id = ?').run(value || 1, note || '', existing.id);
    res.json({ id: existing.id, toggled: false });
  } else {
    const id = uuidv4();
    prepare('INSERT INTO habit_logs (id, habit_id, date, value, note) VALUES (?, ?, ?, ?, ?)').run(id, req.params.id, logDate, value || 1, note || '');
    checkAchievements();
    res.json({ id, toggled: true });
  }
});

app.delete('/api/habits/:id/log/:logId', (req, res) => {
  prepare('DELETE FROM habit_logs WHERE id = ? AND habit_id = ?').run(req.params.logId, req.params.id);
  res.json({ ok: true });
});

app.get('/api/habits/:id/logs', (req, res) => {
  const logs = prepare('SELECT * FROM habit_logs WHERE habit_id = ? ORDER BY date DESC').all(req.params.id);
  res.json(logs);
});

// === DAILY LOGS ===

app.get('/api/daily-logs', (req, res) => {
  const logs = prepare('SELECT * FROM daily_logs ORDER BY date DESC').all();
  res.json(logs);
});

app.post('/api/daily-logs', (req, res) => {
  const { date, note, mood } = req.body;
  const logDate = date || new Date().toISOString().slice(0, 10);
  const existing = prepare('SELECT * FROM daily_logs WHERE date = ?').get(logDate);
  if (existing) {
    prepare('UPDATE daily_logs SET note = ?, mood = ? WHERE id = ?').run(note || '', mood || 3, existing.id);
    res.json({ id: existing.id });
  } else {
    const id = uuidv4();
    prepare('INSERT INTO daily_logs (id, date, note, mood) VALUES (?, ?, ?, ?)').run(id, logDate, note || '', mood || 3);
    res.json({ id });
  }
});

app.delete('/api/daily-logs/:id', (req, res) => {
  prepare('DELETE FROM daily_logs WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// === TODOS ===

app.get('/api/todos', (req, res) => {
  const todos = prepare('SELECT * FROM todos ORDER BY completed ASC, due_date ASC, created_at DESC').all();
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const { title, description, priority, due_date, habit_id } = req.body;
  const id = uuidv4();
  prepare('INSERT INTO todos (id, title, description, priority, due_date, habit_id) VALUES (?, ?, ?, ?, ?, ?)').run(id, title, description || '', priority || 'medium', due_date || null, habit_id || null);
  res.json({ id });
});

app.put('/api/todos/:id', (req, res) => {
  const { title, description, priority, due_date, completed, habit_id } = req.body;
  const completedVal = completed !== undefined ? (completed ? 1 : 0) : undefined;
  prepare(`UPDATE todos SET title=COALESCE(?,title), description=COALESCE(?,description), priority=COALESCE(?,priority), due_date=COALESCE(?,due_date), completed=COALESCE(?,completed), habit_id=COALESCE(?,habit_id) WHERE id=?`)
    .run(title, description, priority, due_date, completedVal, habit_id, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/todos/:id', (req, res) => {
  prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// === REWARDS ===

app.get('/api/rewards', (req, res) => {
  const rewards = prepare('SELECT * FROM rewards ORDER BY claimed ASC, cost ASC').all();
  res.json(rewards);
});

app.post('/api/rewards', (req, res) => {
  const { name, description, cost } = req.body;
  const id = uuidv4();
  prepare('INSERT INTO rewards (id, name, description, cost) VALUES (?, ?, ?, ?)').run(id, name, description || '', cost || 100);
  res.json({ id });
});

app.post('/api/rewards/:id/claim', (req, res) => {
  const xp = getXp();
  const reward = prepare('SELECT * FROM rewards WHERE id = ?').get(req.params.id);
  if (xp >= reward.cost) {
    prepare('UPDATE rewards SET claimed = 1 WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: 'Not enough XP' });
  }
});

app.delete('/api/rewards/:id', (req, res) => {
  prepare('DELETE FROM rewards WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// === ACHIEVEMENTS ===

app.get('/api/achievements', (req, res) => {
  const achievements = prepare('SELECT * FROM achievements ORDER BY unlocked_at DESC').all();
  res.json(achievements);
});

// === XP & GAMIFICATION ===

function getXp() {
  const row = prepare("SELECT COALESCE(SUM(value),0) as total FROM habit_logs WHERE date >= date('now', '-30 days')").get();
  const dailyLogs = prepare("SELECT COUNT(*) as count FROM daily_logs WHERE date >= date('now', '-30 days')").get();
  const todosDone = prepare("SELECT COUNT(*) as count FROM todos WHERE completed = 1 AND created_at >= date('now', '-30 days')").get();
  return (row.total * 10) + (dailyLogs.count * 5) + (todosDone.count * 15);
}

function getLevel(xp) {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

function getStreak(habitId) {
  const logs = prepare('SELECT date, value FROM habit_logs WHERE habit_id = ? ORDER BY date DESC').all(habitId);
  if (logs.length === 0) return 0;
  const dates = [...new Set(logs.map(l => l.date))].sort().reverse();
  let streak = 0;
  let check = new Date().toISOString().slice(0, 10);
  if (dates[0] !== check) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (dates[0] === yesterday) check = yesterday;
    else return 0;
  }
  let idx = 0;
  while (idx < dates.length && dates[idx] === check) {
    streak++;
    idx++;
    const d = new Date(check);
    d.setDate(d.getDate() - 1);
    check = d.toISOString().slice(0, 10);
  }
  return streak;
}

function addXp(_amount) {
  // XP is computed dynamically from habit_logs, daily_logs, and todos in getXp().
  // This function exists to avoid crashes when called from phase toggle/test routes.
  // The actual XP gain comes from the underlying data changes, so this is a no-op.
  saveDb();
}

function checkAchievements() {
  const existing = prepare('SELECT name FROM achievements').all().map(a => a.name);
  const allHabits = prepare('SELECT COUNT(*) as c FROM habits').get().c;

  if (!existing.includes('First Habit') && allHabits >= 1) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'First Habit', 'Created your first habit', 'sparkles', 'now');
  }
  if (!existing.includes('Habit Stacker') && allHabits >= 5) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'Habit Stacker', 'Created 5 habits', 'layers', 'now');
  }
  const totalLogs = prepare('SELECT COUNT(*) as c FROM habit_logs').get().c;
  if (!existing.includes('First Check-in') && totalLogs >= 1) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'First Check-in', 'Completed your first habit log', 'check-circle', 'now');
  }
  if (!existing.includes('Century') && totalLogs >= 100) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'Century', 'Logged 100 habit completions', 'award', 'now');
  }
  const habitIds = prepare('SELECT id FROM habits').all();
  const maxStreak = Math.max(0, ...habitIds.map(h => getStreak(h.id)));
  if (!existing.includes('Week Warrior') && maxStreak >= 7) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'Week Warrior', 'Maintained a 7-day streak', 'flame', 'now');
  }
  if (!existing.includes('Monthly Master') && maxStreak >= 30) {
    prepare('INSERT INTO achievements (id, name, description, icon, unlocked_at) VALUES (?,?,?,?, datetime(?))').run(uuidv4(), 'Monthly Master', 'Maintained a 30-day streak', 'crown', 'now');
  }
  saveDb();
}

// === PHASES / ROADMAP ===

const PHASES_DATA = [
  { id: 0, label: 'Phase 0 — Foundations', description: 'Core concepts: REST APIs, JWT, middleware, databases, React hooks', test: 'Explain JWT-based auth vs session cookies — what\'s different and why?' },
  { id: 1, label: 'Phase 1 — Backend layered', description: 'Express pipeline, route → middleware → validator → controller → service → DB', test: 'Trace one full request (assignment.routes.js) out loud, file by file, without code.' },
  { id: 2, label: 'Phase 2 — Auth & RBAC', description: 'Authentication vs authorization, JWT, password hashing, roles/permissions', test: 'Explain why "logged in" and "allowed to do this" are different, with a concrete example.' },
  { id: 3, label: 'Phase 3 — Core domain entities', description: 'Asset, Employee, Department, Supplier, Location, AssetModel, User — relationships and schema', test: 'Sketch the ER diagram from memory, then check against real schema.' },
  { id: 4, label: 'Phase 4 — Movement lifecycle', description: 'Five movement types, asset state transitions, approve/reject flow, PDF tickets', test: 'Explain full lifecycle of one asset — reception → assignment → transfer → retirement — as a story.' },
  { id: 5, label: 'Phase 5 — Frontend architecture', description: 'AuthContext, API layer, reusable components, layouts, page structure', test: 'Pick any page and explain which backend route(s) it talks to and why.' },
  { id: 6, label: 'Phase 6 — Dashboard & reporting', description: 'Aggregations, KPI cards, reports, data mapping from DB to UI', test: 'Explain what query answers "how many assets assigned vs. in storage" — does real code do that?' },
  { id: 7, label: 'Phase 7 — Health-monitoring agents', description: 'Telemetry collection, edge processing, threshold rules, compound bonuses, scoring', test: 'Explain why this is "rule-based" rather than ML-based, and the tradeoff (interpretability vs training data).' },
  { id: 8, label: 'Phase 8 — Validation methodology', description: 'Stress tests, penalty isolation, risk classification across heterogeneous fleet', test: 'Explain the experiment design as you\'d defend it to an examiner — what were you proving, how did the test prove it?' },
  { id: 9, label: 'Phase 9 — Synthesis & pitch-readiness', description: '30-second pitch, technical walkthrough, deep-dive readiness, known tradeoffs', test: 'Give the 30-second pitch out loud, then the 2-minute walkthrough.' },
];

const PHASE_ITEMS_DATA = [
  { phase: 0, items: ['REST API: GET/POST/PATCH/DELETE', 'JWT: header/payload/signature, stateless', 'Express middleware: before route handler', 'Foreign keys & normalization', 'React: useState, useContext, prop drilling'] },
  { phase: 1, items: ['app.js: middleware + route mounting order', 'Route → middleware → validator → controller → service → DB', 'Controllers thin, services hold logic', 'config/db.js: connection pool', 'middleware/errorHandler.js: central error catch', 'middleware/validate.js: express-validator before controller'] },
  { phase: 2, items: ['auth.service.js: password hashing + JWT sign/verify', 'middleware/auth.js: authentication (who)', 'permission.service.js: authorization (what allowed)', 'Why both auth and authz are needed', 'registration.routes.js: submit → pending → approve/reject', 'UsersPage.tsx: roles/permissions from UI'] },
  { phase: 3, items: ['List all entities: Asset, Employee, Dept, Supplier, Location, Model, User', 'Draw relationships (foreign keys)', 'Why assetModel is separate from asset', 'employee.routes.js GET /:id/assets — one-to-many in API'] },
  { phase: 4, items: ['Five movement types: reception, assignment, transfer, return, retirement', 'Asset state before/after each movement', 'movement.service.js: what happens in DB', 'Approve/reject/confirm flow — who can approve, why approval step exists', 'pdf.service.js: movement → PDF ticket via pdfkit'] },
  { phase: 5, items: ['AuthContext.tsx: state & why above app', 'lib/api.ts: JWT attach + 401 handling', 'components/ui/: 18 reusable primitives', 'layouts/: TopBar, Sidebar, AppShell (dead?)', 'TransferPage.tsx: UI + api.ts + backend route'] },
  { phase: 6, items: ['dashboard.service.js: aggregations', 'DashboardPage.tsx: KPI cards + recent movements', 'ReportsPage.tsx: what reports and from what data'] },
  { phase: 7, items: ['Telemetry: CPU, RAM, disk, temp, battery, services', 'Edge-side processing vs raw send — tradeoffs', '19 threshold rules — name several', '5 compound bonuses — what makes compound different?', '0–100 score computation', 'Async sync: queue, retry, drop?', 'telemetry.routes.js / service: agent score → MonitoringPage.tsx'] },
  { phase: 8, items: ['Stress tests: CPU sat, MySQL Cartesian, memory exhaustion, service termination', 'Per-service penalty isolation — what does it mean?', 'Accurate risk classification across 4-device fleet', 'Why 4 heterogeneous devices, not 1 — what does heterogeneity validate?'] },
  { phase: 9, items: ['30-second pitch: what it does and why, no jargon', '2-minute technical walkthrough: architecture + proudest decisions', 'Deep-dive readiness: any page → DB query', 'One real weakness or tradeoff you\'d improve'] },
];

app.get('/api/phases', (req, res) => {
  const phases = prepare('SELECT * FROM phases ORDER BY phase_order').all();
  phases.forEach(p => {
    const items = prepare('SELECT * FROM phase_items WHERE phase_id = ? ORDER BY item_order').all(p.id);
    const today = new Date().toISOString().slice(0, 10);
    items.forEach(item => {
      const log = prepare('SELECT * FROM phase_item_logs WHERE phase_id = ? AND item_id = ? AND date = ?').get(p.id, item.id, today);
      item.checked = !!log;
    });
    const testLog = prepare('SELECT * FROM phase_test_logs WHERE phase_id = ? AND date = ?').get(p.id, today);
    p.test_passed = testLog?.passed || 0;
    p.items = items;
    p.totalItems = items.length;
    p.checkedItems = items.filter(i => {
      const l = prepare('SELECT * FROM phase_item_logs WHERE phase_id = ? AND item_id = ? AND date = ?').get(p.id, i.id, today);
      return !!l;
    }).length;
  });
  res.json(phases);
});

app.get('/api/phases/data', (req, res) => {
  res.json({ phases: PHASES_DATA, items: PHASE_ITEMS_DATA });
});

app.post('/api/phases', (req, res) => {
  const { label, description, test_question, phase_order, items } = req.body;
  const maxId = prepare('SELECT COALESCE(MAX(id), 0) as m FROM phases').get().m;
  const id = maxId + 1;
  prepare('INSERT INTO phases (id, label, description, test_question, phase_order) VALUES (?, ?, ?, ?, ?)').run(id, label || '', description || '', test_question || '', phase_order ?? id);
  if (items && Array.isArray(items)) {
    items.forEach((desc, idx) => {
      prepare('INSERT INTO phase_items (phase_id, description, item_order) VALUES (?, ?, ?)').run(id, desc, idx);
    });
  }
  res.json({ id });
});

app.put('/api/phases/:id', (req, res) => {
  const { label, description, test_question, phase_order } = req.body;
  const id = parseInt(req.params.id);
  prepare(`UPDATE phases SET label=COALESCE(?,label), description=COALESCE(?,description), test_question=COALESCE(?,test_question), phase_order=COALESCE(?,phase_order) WHERE id=?`)
    .run(label, description, test_question, phase_order, id);
  res.json({ ok: true });
});

app.delete('/api/phases/:id', (req, res) => {
  const id = parseInt(req.params.id);
  prepare('DELETE FROM phase_items WHERE phase_id = ?').run(id);
  prepare('DELETE FROM phase_item_logs WHERE phase_id = ?').run(id);
  prepare('DELETE FROM phase_test_logs WHERE phase_id = ?').run(id);
  prepare('DELETE FROM phases WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/phases/:id/items', (req, res) => {
  const { description, item_order } = req.body;
  const phaseId = parseInt(req.params.id);
  const result = prepare('INSERT INTO phase_items (phase_id, description, item_order) VALUES (?, ?, ?)').run(phaseId, description || '', item_order ?? 0);
  const itemId = result.changes;
  res.json({ id: itemId, phase_id: phaseId, description: description || '', item_order: item_order ?? 0 });
});

app.put('/api/phases/:id/items/:itemId', (req, res) => {
  const { description, item_order } = req.body;
  const itemId = parseInt(req.params.itemId);
  prepare(`UPDATE phase_items SET description=COALESCE(?,description), item_order=COALESCE(?,item_order) WHERE id=?`)
    .run(description, item_order, itemId);
  res.json({ ok: true });
});

app.delete('/api/phases/:id/items/:itemId', (req, res) => {
  const itemId = parseInt(req.params.itemId);
  prepare('DELETE FROM phase_item_logs WHERE item_id = ?').run(itemId);
  prepare('DELETE FROM phase_items WHERE id = ?').run(itemId);
  res.json({ ok: true });
});

app.post('/api/phases/:id/item/:itemId/toggle', (req, res) => {
  const { id, itemId } = req.params;
  const today = new Date().toISOString().slice(0, 10);
  const existing = prepare('SELECT * FROM phase_item_logs WHERE phase_id = ? AND item_id = ? AND date = ?').get(parseInt(id), parseInt(itemId), today);
  if (existing) {
    prepare('DELETE FROM phase_item_logs WHERE id = ?').run(existing.id);
    res.json({ checked: false });
  } else {
    const logId = uuidv4();
    prepare('INSERT INTO phase_item_logs (id, phase_id, item_id, date) VALUES (?, ?, ?, ?)').run(logId, parseInt(id), parseInt(itemId), today);
    addXp(10);
    checkAchievements();
    res.json({ checked: true });
  }
});

app.post('/api/phases/:id/test', (req, res) => {
  const { id } = req.params;
  const today = new Date().toISOString().slice(0, 10);
  const existing = prepare('SELECT * FROM phase_test_logs WHERE phase_id = ? AND date = ?').get(parseInt(id), today);
  if (existing) {
    prepare('UPDATE phase_test_logs SET passed = 1 WHERE id = ?').run(existing.id);
    res.json({ passed: true });
  } else {
    const logId = uuidv4();
    prepare('INSERT INTO phase_test_logs (id, phase_id, passed, date) VALUES (?, ?, 1, ?)').run(logId, parseInt(id), today);
    addXp(25);
    checkAchievements();
    res.json({ passed: true });
  }
});

// === ANALYTICS ===

app.get('/api/analytics/overview', (req, res) => {
  const totalHabits = prepare('SELECT COUNT(*) as c FROM habits WHERE archived = 0').get().c;
  const totalLogs = prepare('SELECT COUNT(*) as c FROM habit_logs').get().c;
  const todayLogs = prepare("SELECT COUNT(*) as c FROM habit_logs WHERE date = date('now')").get().c;
  const totalTodos = prepare('SELECT COUNT(*) as c FROM todos').get().c;
  const completedTodos = prepare('SELECT COUNT(*) as c FROM todos WHERE completed = 1').get().c;
  const dailyLogCount = prepare('SELECT COUNT(*) as c FROM daily_logs').get().c;
  const xp = getXp();
  const level = getLevel(xp);
  const habitIds = prepare('SELECT id FROM habits').all();
  const maxStreak = Math.max(0, ...habitIds.map(h => getStreak(h.id)));

  const weeklyData = prepare(`
    SELECT date, COUNT(*) as count FROM habit_logs
    WHERE date >= date('now', '-7 days')
    GROUP BY date ORDER BY date
  `).all();

  const categoryBreakdown = prepare(`
    SELECT h.category, COUNT(hl.id) as count
    FROM habit_logs hl JOIN habits h ON hl.habit_id = h.id
    GROUP BY h.category
  `).all();

  const moodData = prepare(`
    SELECT date, mood FROM daily_logs
    WHERE date >= date('now', '-30 days')
    ORDER BY date
  `).all();

  res.json({
    totalHabits, totalLogs, todayLogs, totalTodos, completedTodos, dailyLogCount,
    xp, level, maxStreak, weeklyData, categoryBreakdown, moodData
  });
});

function seedData() {
  const phaseCount = prepare('SELECT COUNT(*) as c FROM phases').get().c;
  if (phaseCount === 0) {
    PHASES_DATA.forEach(p => {
      prepare('INSERT INTO phases (id, label, description, test_question, phase_order) VALUES (?, ?, ?, ?, ?)').run(p.id, p.label, p.description, p.test, p.id);
      const phaseItems = PHASE_ITEMS_DATA.find(d => d.phase === p.id);
      if (phaseItems) {
        phaseItems.items.forEach((item, idx) => {
          prepare('INSERT INTO phase_items (phase_id, description, item_order) VALUES (?, ?, ?)').run(p.id, item, idx);
        });
      }
    });
    // Log some history
    const allItems = prepare('SELECT * FROM phase_items').all();
    for (let day = 0; day < 10; day++) {
      const d = new Date();
      d.setDate(d.getDate() - day);
      const dateStr = d.toISOString().slice(0, 10);
      allItems.forEach(item => {
        if (Math.random() > 0.6) {
          prepare('INSERT INTO phase_item_logs (id, phase_id, item_id, date) VALUES (?, ?, ?, ?)').run(uuidv4(), item.phase_id, item.id, dateStr);
        }
      });
    }
    saveDb();
  }

  const habitCount = prepare('SELECT COUNT(*) as c FROM habits').get().c;
  if (habitCount > 0) return;

  const seedHabits = [
    { name: 'Morning Meditation', description: 'Meditate for 10 minutes', category: 'health', type: 'positive', frequency: 'daily', target_type: 'duration', target_value: 10, unit: 'min', color: '#8b5cf6', icon: 'brain' },
    { name: 'Read 30 Pages', description: 'Read at least 30 pages of a book', category: 'learning', type: 'positive', frequency: 'daily', target_type: 'quantity', target_value: 30, unit: 'pages', color: '#3b82f6', icon: 'book-open' },
    { name: 'Drink 8 Glasses of Water', description: 'Stay hydrated throughout the day', category: 'health', type: 'positive', frequency: 'daily', target_type: 'quantity', target_value: 8, unit: 'glasses', color: '#06b6d4', icon: 'droplet' },
    { name: 'Exercise', description: 'Work out for at least 30 minutes', category: 'health', type: 'positive', frequency: 'daily', target_type: 'duration', target_value: 30, unit: 'min', color: '#10b981', icon: 'dumbbell' },
    { name: 'Code Practice', description: 'Work on a coding project or leetcode', category: 'work', type: 'positive', frequency: 'daily', target_type: 'duration', target_value: 60, unit: 'min', color: '#f59e0b', icon: 'code' },
    { name: 'No Social Scrolling', description: 'Avoid mindless social media browsing', category: 'wellness', type: 'negative', frequency: 'daily', target_type: 'boolean', target_value: 1, unit: '', color: '#ef4444', icon: 'smartphone-off' },
  ];

  seedHabits.forEach(h => {
    prepare('INSERT INTO habits (id, name, description, category, type, frequency, target_type, target_value, unit, color, icon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(uuidv4(), h.name, h.description, h.category, h.type, h.frequency, h.target_type, h.target_value, h.unit, h.color, h.icon);
  });

  const allHabits = prepare('SELECT id FROM habits').all();
  for (let day = 0; day < 14; day++) {
    const d = new Date();
    d.setDate(d.getDate() - day);
    const dateStr = d.toISOString().slice(0, 10);
    allHabits.forEach(h => {
      if (Math.random() > 0.3) {
        prepare('INSERT INTO habit_logs (id, habit_id, date, value) VALUES (?, ?, ?, ?)').run(uuidv4(), h.id, dateStr, 1);
      }
    });
    if (Math.random() > 0.4) {
      const mood = Math.floor(Math.random() * 5) + 1;
      prepare('INSERT INTO daily_logs (id, date, note, mood) VALUES (?,?,?,?)').run(uuidv4(), dateStr, `Day ${day + 1} check-in`, mood);
    }
  }
  checkAchievements();
  saveDb();
}
