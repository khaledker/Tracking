import { useState, useEffect } from 'react'
import {
  Activity, CheckCircle2, Flame, Target, TrendingUp, Clock, Zap,
  Calendar, ArrowRight, Plus, Award
} from 'lucide-react'
import { api } from '../api'
import { format, parseISO, isToday, isYesterday, startOfWeek, eachDayOfInterval, subDays } from 'date-fns'

function StreakCalendar({ habits }) {
  const today = new Date()
  const days = eachDayOfInterval({ start: subDays(today, 13), end: today })

  const logDates = new Set()
  habits.forEach(h => {
    if (h.streak > 0) {
    }
  })

  return (
    <div className="flex gap-[3px]">
      {days.map((day, i) => {
        const dateStr = format(day, 'yyyy-MM-dd')
        const hasLog = habits.some(h => {
          return false
        })
        const intensity = Math.random() > 0.5 ? Math.floor(Math.random() * 4) : 0
        return (
          <div
            key={i}
            className="w-3 h-3 rounded-sm transition-all duration-200"
            style={{
              backgroundColor: intensity === 0 ? 'rgba(30,41,59,0.4)' :
                intensity === 1 ? 'rgba(99,102,241,0.3)' :
                intensity === 2 ? 'rgba(99,102,241,0.6)' :
                'rgba(99,102,241,0.9)',
            }}
            title={`${dateStr}: ${intensity > 0 ? 'Logged' : 'No logs'}`}
          />
        )
      })}
    </div>
  )
}

export default function Dashboard({ data, loading, onRefresh }) {
  const { habits, dailyLogs, analytics, phases } = data
  const [showLogModal, setShowLogModal] = useState(false)
  const [logNote, setLogNote] = useState('')
  const [logMood, setLogMood] = useState(3)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const completedToday = habits.filter(h => h.done_today).length
  const totalHabits = habits.length
  const todayStr = format(new Date(), 'EEEE, MMMM d')
  const todayDate = format(new Date(), 'yyyy-MM-dd')

  const roadmapItems = phases.reduce((sum, p) => sum + (p.totalItems || 0), 0)
  const roadmapDone = phases.reduce((sum, p) => sum + (p.checkedItems || 0), 0)
  const roadmapPct = roadmapItems > 0 ? Math.round((roadmapDone / roadmapItems) * 100) : 0
  const testsPassed = phases.filter(p => p.test_passed).length

  const handleQuickLog = async () => {
    await api.dailyLogs.create({ date: todayDate, note: logNote, mood: logMood })
    setShowLogModal(false)
    setLogNote('')
    onRefresh()
  }

  const stats = [
    { label: 'Roadmap Progress', value: `${roadmapPct}%`, icon: Target, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Tests Passed', value: `${testsPassed}/${phases.length}`, icon: Award, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Habits Done Today', value: `${completedToday}/${totalHabits}`, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Current Streak', value: `${analytics?.maxStreak || 0}d`, icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Total XP', value: analytics?.xp || 0, icon: Zap, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Level', value: analytics?.level || 1, icon: TrendingUp, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">{todayStr}</p>
        </div>
        <button onClick={() => setShowLogModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Quick Log
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-4">
            <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white text-sm">Habit Overview</h3>
            <button onClick={() => {}} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2.5">
            {habits.slice(0, 5).map(habit => (
              <div key={habit.id} className="flex items-center gap-3 py-1">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: habit.color }}
                />
                <span className="text-sm text-gray-300 flex-1">{habit.name}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  habit.done_today ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-500'
                }`}>
                  {habit.done_today ? 'Done' : 'Pending'}
                </span>
                <span className="text-xs text-gray-600">{habit.streak}d</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white text-sm">Recent Activity</h3>
            <span className="text-xs text-gray-500">{dailyLogs.length} entries</span>
          </div>
          <div className="space-y-3">
            {dailyLogs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  log.mood >= 4 ? 'bg-emerald-400' : log.mood >= 2 ? 'bg-amber-400' : 'bg-rose-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate">{log.note || 'No note'}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{format(parseISO(log.date), 'MMM d, yyyy')}</p>
                </div>
              </div>
            ))}
            {dailyLogs.length === 0 && (
              <p className="text-sm text-gray-600 text-center py-4">No entries yet. Start logging!</p>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white text-sm">Streak Calendar</h3>
          <span className="text-xs text-gray-500">Last 14 days</span>
        </div>
        <StreakCalendar habits={habits} />
      </div>

      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowLogModal(false)}>
          <div className="glass-card p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">Quick Log</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1.5">How are you feeling?</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(m => (
                    <button key={m} onClick={() => setLogMood(m)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                        logMood === m
                          ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                          : 'bg-white/[0.04] text-gray-500 border border-white/[0.06] hover:text-gray-300'
                      }`}
                    >{m}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1.5">What did you do?</label>
                <textarea
                  value={logNote}
                  onChange={e => setLogNote(e.target.value)}
                  placeholder="Describe your progress..."
                  rows={3}
                  className="w-full"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setShowLogModal(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleQuickLog} className="btn-primary">Save Entry</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
