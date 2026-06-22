# HabitFlow — Habit Tracker + ITAM Roadmap

A dark-themed, single-user habit tracker and learning roadmap app. Track daily habits, manage tasks, journal with mood ratings, view analytics, earn XP/achievements, and work through a structured ITAM curriculum.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite) ![Express](https://img.shields.io/badge/Express-4-000000?logo=express) ![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?logo=sqlite) ![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss)

---

## Features

- **Habit Tracking** — Create habits with categories, target types, and colors. Log daily completions with streak tracking.
- **Task Management** — Todos with priority, due dates, and optional habit linking. Mark complete or delete.
- **Daily Journal** — Mood ratings (1–5) with free-text notes. Upserted per date.
- **Analytics Dashboard** — Weekly bar chart, category breakdown donut chart, mood trend area chart, summary stats.
- **Gamification** — XP/level system, unlockable achievements, reward shop with claim flow.
- **ITAM Roadmap** — 10 pre-seeded learning phases (REST APIs, backend architecture, auth/RBAC, domain entities, asset lifecycle, frontend, dashboards, health monitoring, validation, pitch readiness). Each phase has checklist items and a test question. **Edit mode** allows adding, editing, and deleting phases and items inline.
- **All Data Local** — SQLite database via `sql.js`. No external DB server or internet required.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, Tailwind CSS 3, Recharts 2, Lucide React, date-fns 3 |
| Backend | Express 4, sql.js (SQLite) |
| Database | SQLite via `sql.js` (single file: `server/data.db`) |
| Ports | Client `:5173`, API `:3001` |

---

## Quick Start

```bash
# 1. Install dependencies
cd client && npm install && cd ../server && npm install && cd ..

# 2. Start both client and API server
npm run dev
```

Open **http://127.0.0.1:5173** in your browser.

> On first launch, the server auto-creates `server/data.db`, creates all tables, and seeds sample data (10 phases with items, 6 habits with 14 days of history, achievements).

### Start separately

```bash
# Terminal 1 — API server
cd server && npm run dev     # http://localhost:3001

# Terminal 2 — Frontend
cd client && npm run dev     # http://127.0.0.1:5173
```

---

## Project Structure

```
Tracking/
├── package.json              # Root orchestration (npm run dev)
├── scripts/
│   └── dev.mjs               # Concurrent launcher for client + server
├── client/
│   ├── index.html            # Entry HTML
│   ├── vite.config.js        # Vite config + /api proxy to :3001
│   ├── tailwind.config.js    # Custom dark theme
│   └── src/
│       ├── main.jsx          # React entry
│       ├── App.jsx           # SPA shell + routing
│       ├── api.js            # API client (fetch-based)
│       ├── index.css         # Global styles, glass UI, animations
│       └── components/
│           ├── Sidebar.jsx       # Navigation + XP/level/streak
│           ├── Dashboard.jsx     # Home — stats, habits, calendar, quick-log
│           ├── Habits.jsx        # Habit CRUD grid
│           ├── DailyLog.jsx      # Mood journal
│           ├── Todos.jsx         # Task manager
│           ├── Analytics.jsx     # Charts & summary
│           ├── Gamification.jsx  # XP, achievements, rewards
│           └── Roadmap.jsx       # ITAM roadmap with inline editing
└── server/
    ├── data.db               # SQLite database (auto-created)
    ├── test_db.js            # Manual wrapper test
    └── src/
        ├── index.js          # Express server — all routes, seed data, XP logic
        └── database.js       # sql.js init, schema DDL, save/export, prepare()
```

---

## API Overview

All endpoints are under `/api` and accept/return JSON.

| Resource | Endpoints |
|----------|-----------|
| **Habits** | `GET/POST /habits`, `PUT/DELETE /habits/:id`, `POST /habits/:id/log`, `DELETE /habits/:id/log/:logId`, `GET /habits/:id/logs` |
| **Daily Logs** | `GET/POST /daily-logs`, `DELETE /daily-logs/:id` |
| **Todos** | `GET/POST /todos`, `PUT/DELETE /todos/:id` |
| **Rewards** | `GET/POST /rewards`, `POST /rewards/:id/claim`, `DELETE /rewards/:id` |
| **Achievements** | `GET /achievements` |
| **Analytics** | `GET /analytics/overview` |
| **Phases** | `GET/POST /phases`, `PUT/DELETE /phases/:id`, `POST /phases/:id/items`, `PUT/DELETE /phases/:id/items/:itemId`, `POST /phases/:id/item/:itemId/toggle`, `POST /phases/:id/test` |

---

## Configuration

No environment variables are required. All defaults are hardcoded:

- Server port: `3001` (change in `server/src/index.js`)
- Client host/port: `127.0.0.1:5173` (change in `client/vite.config.js`)
- API proxy target: `http://localhost:3001` (change in `client/vite.config.js`)

---

## License

MIT
