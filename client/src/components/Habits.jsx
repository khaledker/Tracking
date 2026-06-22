import { useState } from 'react'
import {
  Plus, Check, Trash2, Brain, BookOpen, Droplet, Dumbbell, Code,
  Smartphone, PhoneOff, MoreHorizontal, Target, Flame, Clock
} from 'lucide-react'
import { api } from '../api'

const ICONS = { Brain, BookOpen, Droplet, Dumbbell, Code, Smartphone, PhoneOff, Target, Flame, Clock }

const CATEGORIES = [
  { value: 'health', label: 'Health', color: '#10b981' },
  { value: 'learning', label: 'Learning', color: '#3b82f6' },
  { value: 'work', label: 'Work', color: '#f59e0b' },
  { value: 'wellness', label: 'Wellness', color: '#8b5cf6' },
  { value: 'fitness', label: 'Fitness', color: '#ef4444' },
  { value: 'social', label: 'Social', color: '#ec4899' },
  { value: 'finance', label: 'Finance', color: '#14b8a6' },
  { value: 'general', label: 'General', color: '#6366f1' },
]

export default function Habits({ data, loading, onRefresh }) {
  const { habits } = data
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', description: '', category: 'general', type: 'positive',
    frequency: 'daily', target_type: 'boolean', target_value: 1, unit: '',
    color: '#6366f1', icon: 'target',
  })
  const [filter, setFilter] = useState('all')

  const handleCreate = async () => {
    if (!form.name.trim()) return
    await api.habits.create(form)
    setShowForm(false)
    setForm({ name: '', description: '', category: 'general', type: 'positive', frequency: 'daily', target_type: 'boolean', target_value: 1, unit: '', color: '#6366f1', icon: 'target' })
    onRefresh()
  }

  const handleToggle = async (habit) => {
    if (habit.done_today) {
      const logs = await api.habits.logs(habit.id)
      const todayLog = logs.find(l => l.date === new Date().toISOString().slice(0, 10))
      if (todayLog) await api.habits.removeLog(habit.id, todayLog.id)
    } else {
      await api.habits.log(habit.id, { value: habit.target_value || 1 })
    }
    onRefresh()
  }

  const handleDelete = async (id) => {
    await api.habits.delete(id)
    onRefresh()
  }

  const filtered = filter === 'all' ? habits : habits.filter(h => h.category === filter)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Habits</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage your daily habits</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Habit
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
          filter === 'all' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/[0.04] text-gray-500 border border-white/[0.06] hover:text-gray-300'
        }`}>All</button>
        {CATEGORIES.map(cat => (
          <button key={cat.value} onClick={() => setFilter(cat.value)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            filter === cat.value ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/[0.04] text-gray-500 border border-white/[0.06] hover:text-gray-300'
          }`}>{cat.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(habit => {
          const cat = CATEGORIES.find(c => c.value === habit.category) || CATEGORIES[7]
          return (
            <div key={habit.id} className="glass-card p-5 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${habit.color}20` }}>
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: habit.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{habit.name}</h3>
                    <span className="text-xs" style={{ color: cat.color }}>{cat.label}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(habit.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {habit.description && (
                <p className="text-xs text-gray-500 mb-3">{habit.description}</p>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400 font-semibold">{habit.streak}</span>
                  <span>day streak</span>
                </div>
                {habit.target_type !== 'boolean' && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Target className="w-3 h-3" />
                    <span>{habit.target_value} {habit.unit}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleToggle(habit)}
                className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                  habit.done_today
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-white/[0.04] text-gray-400 border border-white/[0.06] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Check className={`w-4 h-4 ${habit.done_today ? 'opacity-100' : 'opacity-0'}`} />
                {habit.done_today ? 'Completed Today' : 'Mark as Done'}
              </button>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-600">
            <Target className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No habits found. Create your first habit!</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="glass-card p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">Create New Habit</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Morning Meditation" className="w-full" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Optional description..." rows={2} className="w-full" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full">
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full">
                    <option value="positive">Build (Positive)</option>
                    <option value="negative">Quit (Negative)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Frequency</label>
                  <select value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value})} className="w-full">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Target Type</label>
                  <select value={form.target_type} onChange={e => setForm({...form, target_type: e.target.value})} className="w-full">
                    <option value="boolean">Check-off (Done/Not)</option>
                    <option value="quantity">Quantity (count)</option>
                    <option value="duration">Duration (minutes)</option>
                  </select>
                </div>
              </div>
              {form.target_type !== 'boolean' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-400 block mb-1">Target Value</label>
                    <input type="number" value={form.target_value} onChange={e => setForm({...form, target_value: parseInt(e.target.value) || 1})} className="w-full" min="1" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 block mb-1">Unit</label>
                    <input value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} placeholder="e.g. min, pages" className="w-full" />
                  </div>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-400 block mb-1">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {['#6366f1','#8b5cf6','#3b82f6','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#06b6d4','#f97316'].map(c => (
                    <button key={c} onClick={() => setForm({...form, color: c})}
                      className={`w-8 h-8 rounded-lg transition-all ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0f] scale-110' : 'hover:scale-110'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleCreate} className="btn-primary">Create Habit</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
