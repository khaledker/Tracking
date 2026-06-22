import { useState, useMemo } from 'react'
import {
  BarChart3, TrendingUp, Activity, PieChart, Calendar,
  Award, Clock, Target, Brain, Zap, Download
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6']

export default function Analytics({ data, loading, onRefresh }) {
  const { analytics } = data
  const [period, setPeriod] = useState('week')

  if (loading || !analytics) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
  }

  const weeklyChartData = analytics.weeklyData?.length > 0
    ? analytics.weeklyData.map(d => ({ ...d, name: d.date?.slice(5) || d.name }))
    : Array.from({length: 7}, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (6 - i))
        return { name: d.toISOString().slice(5, 10), count: 0, date: d.toISOString().slice(0, 10) }
      })

  const categoryData = analytics.categoryBreakdown?.length > 0
    ? analytics.categoryBreakdown
    : [{ category: 'health', count: 0 }, { category: 'learning', count: 0 }, { category: 'work', count: 0 }]

  const moodChartData = analytics.moodData?.length > 0
    ? analytics.moodData.slice(-14).map(d => ({ ...d, name: d.date?.slice(5) }))
    : []

  const completionRate = analytics.totalTodos > 0
    ? Math.round((analytics.completedTodos / analytics.totalTodos) * 100)
    : 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Track your progress and insights</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                period === p ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/[0.04] text-gray-500 border border-white/[0.06] hover:text-gray-300'
              }`}
            >{p === 'week' ? 'This Week' : 'This Month'}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Logs', value: analytics.totalLogs, icon: Activity, color: 'text-indigo-400' },
          { label: 'Today', value: analytics.todayLogs, icon: Clock, color: 'text-emerald-400' },
          { label: 'Best Streak', value: `${analytics.maxStreak}d`, icon: TrendingUp, color: 'text-amber-400' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'text-purple-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            Weekly Activity
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b', border: '1px solid rgba(148,163,184,0.1)',
                  borderRadius: '8px', color: '#e2e8f0', fontSize: '12px'
                }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-purple-400" />
            Category Breakdown
          </h3>
          <div className="flex items-center justify-center h-[200px]">
            <ResponsiveContainer width="100%" height={200}>
              <RePieChart>
                <Pie
                  data={categoryData}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  innerRadius={40}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1e293b', border: '1px solid rgba(148,163,184,0.1)',
                    borderRadius: '8px', color: '#e2e8f0', fontSize: '12px'
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {categoryData.map((d, i) => (
              <span key={i} className="text-[10px] text-gray-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {d.category}
              </span>
            ))}
          </div>
        </div>

        {moodChartData.length > 0 && (
          <div className="glass-card p-5 lg:col-span-2">
            <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-rose-400" />
              Mood Trend (Last 14 Days)
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={moodChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 5]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b', border: '1px solid rgba(148,163,184,0.1)',
                    borderRadius: '8px', color: '#e2e8f0', fontSize: '12px'
                  }}
                />
                <Area type="monotone" dataKey="mood" stroke="#ec4899" fill="#ec4899" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
