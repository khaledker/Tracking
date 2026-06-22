import { useState } from 'react'
import {
  LayoutDashboard, CheckCircle, ListTodo, FileText, BarChart3, Award, Map,
  Menu, X, Flame, Zap, ChevronRight
} from 'lucide-react'

const iconMap = {
  LayoutDashboard, CheckCircle, ListTodo, FileText, BarChart3, Award, Map,
}

export default function Sidebar({ activePage, onNavigate, pages, xp, level, maxStreak, todayLogs }) {
  const [open, setOpen] = useState(false)

  const nextLevelXp = level * level * 100
  const currentXp = xp
  const xpPct = Math.min(100, (currentXp / nextLevelXp) * 100)

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setOpen(false)} />
      )}

      <aside className={`
        fixed md:sticky top-0 left-0 h-full z-50 md:z-0
        w-64 flex-shrink-0
        bg-[#0a0a0f] border-r border-white/[0.06]
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        flex flex-col
      `}>
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white">HabitFlow</span>
          </div>
          <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {Object.entries(pages).map(([key, page]) => {
            const Icon = iconMap[page.icon]
            const isActive = activePage === key
            return (
              <button
                key={key}
                onClick={() => { onNavigate(key); setOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
              >
                {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
                <span>{page.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />}
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.06] space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Flame className="w-3.5 h-3.5" />
              <span className="font-semibold">{maxStreak}</span>
            </div>
            <span className="text-gray-500">day streak</span>
            <div className="ml-auto flex items-center gap-1 text-gray-400">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-semibold text-indigo-400">{xp}</span>
              <span className="text-gray-600">XP</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Level {level}</span>
              <span>{currentXp}/{nextLevelXp} XP</span>
            </div>
            <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${xpPct}%` }} />
            </div>
          </div>

          <div className="text-[10px] text-gray-600 text-center pt-1">
            {todayLogs > 0 ? `${todayLogs} habits done today` : 'No habits logged yet today'}
          </div>
        </div>
      </aside>

      <button
        className="fixed bottom-6 right-6 z-50 md:hidden w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25 flex items-center justify-center"
        onClick={() => setOpen(true)}
      >
        <Menu className="w-5 h-5 text-white" />
      </button>
    </>
  )
}
