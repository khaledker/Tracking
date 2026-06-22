import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Habits from './components/Habits'
import DailyLog from './components/DailyLog'
import Analytics from './components/Analytics'
import Todos from './components/Todos'
import Gamification from './components/Gamification'
import Roadmap from './components/Roadmap'
import { api } from './api'

const pages = {
  dashboard: { component: Dashboard, label: 'Dashboard', icon: 'LayoutDashboard' },
  roadmap: { component: Roadmap, label: 'Roadmap', icon: 'Map' },
  habits: { component: Habits, label: 'Habits', icon: 'CheckCircle' },
  todos: { component: Todos, label: 'Tasks', icon: 'ListTodo' },
  dailylog: { component: DailyLog, label: 'Daily Log', icon: 'FileText' },
  analytics: { component: Analytics, label: 'Analytics', icon: 'BarChart3' },
  gamification: { component: Gamification, label: 'Gamification', icon: 'Award' },
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [data, setData] = useState({ habits: [], dailyLogs: [], todos: [], rewards: [], achievements: [], analytics: null, phases: [] })
  const [loading, setLoading] = useState(true)

  function loadData() {
    setLoading(true)
    Promise.all([
      api.habits.list(),
      api.dailyLogs.list(),
      api.todos.list(),
      api.rewards.list(),
      api.achievements.list(),
      api.analytics.overview(),
      api.phases.list(),
    ]).then(([habits, dailyLogs, todos, rewards, achievements, analytics, phases]) => {
      setData({ habits, dailyLogs, todos, rewards, achievements, analytics, phases })
      setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  const ActiveComponent = pages[activePage]?.component || Dashboard

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        pages={pages}
        xp={data.analytics?.xp || 0}
        level={data.analytics?.level || 1}
        maxStreak={data.analytics?.maxStreak || 0}
        todayLogs={data.analytics?.todayLogs || 0}
      />
      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto max-h-screen">
        <ActiveComponent data={data} loading={loading} onRefresh={loadData} />
      </main>
    </div>
  )
}
