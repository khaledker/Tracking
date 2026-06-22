import { useState } from 'react'
import { Plus, Trash2, Edit3, Smile, Frown, Meh, Heart } from 'lucide-react'
import { api } from '../api'
import { format, parseISO } from 'date-fns'

const moodIcons = { 1: Frown, 2: Meh, 3: Heart, 4: Smile, 5: Heart }

export default function DailyLog({ data, loading, onRefresh }) {
  const { dailyLogs } = data
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), note: '', mood: 3 })

  const handleSubmit = async () => {
    await api.dailyLogs.create(form)
    setShowForm(false)
    setForm({ date: new Date().toISOString().slice(0, 10), note: '', mood: 3 })
    onRefresh()
  }

  const handleDelete = async (id) => {
    await api.dailyLogs.delete(id)
    onRefresh()
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily Log</h1>
          <p className="text-gray-500 text-sm mt-1">Record your daily reflections and mood</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Entry
        </button>
      </div>

      <div className="space-y-3">
        {dailyLogs.map(log => {
          const MoodIcon = moodIcons[log.mood] || Heart
          const moodColors = { 1: 'text-rose-400', 2: 'text-amber-400', 3: 'text-sky-400', 4: 'text-emerald-400', 5: 'text-purple-400' }
          return (
            <div key={log.id} className="glass-card p-5 group">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center ${moodColors[log.mood]}`}>
                    <MoodIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{format(parseISO(log.date), 'EEEE, MMMM d, yyyy')}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(m => (
                          <div key={m} className={`w-1.5 h-1.5 rounded-full ${m <= log.mood ? moodColors[log.mood] : 'bg-white/[0.06]'}`} />
                        ))}
                      </div>
                      <span className="text-xs text-gray-600">Mood: {log.mood}/5</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => handleDelete(log.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {log.note && (
                <p className="text-sm text-gray-400 mt-3 ml-[52px]">{log.note}</p>
              )}
            </div>
          )
        })}
        {dailyLogs.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <Edit3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No daily entries yet. Start journaling your progress!</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="glass-card p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">New Daily Entry</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1.5">Mood</label>
                <div className="flex gap-3">
                  {[
                    { v: 1, label: 'Bad', icon: Frown, color: 'text-rose-400' },
                    { v: 2, label: 'Okay', icon: Meh, color: 'text-amber-400' },
                    { v: 3, label: 'Good', icon: Heart, color: 'text-sky-400' },
                    { v: 4, label: 'Great', icon: Smile, color: 'text-emerald-400' },
                    { v: 5, label: 'Amazing', icon: Heart, color: 'text-purple-400' },
                  ].map(({ v, label, icon: Icon, color }) => (
                    <button key={v} onClick={() => setForm({...form, mood: v})}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                        form.mood === v
                          ? 'bg-indigo-500/10 border border-indigo-500/30'
                          : 'bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${form.mood === v ? color : 'text-gray-500'}`} />
                      <span className={`text-[10px] ${form.mood === v ? 'text-gray-300' : 'text-gray-600'}`}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Notes</label>
                <textarea
                  value={form.note}
                  onChange={e => setForm({...form, note: e.target.value})}
                  placeholder="How was your day? What did you accomplish?"
                  rows={4}
                  className="w-full"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleSubmit} className="btn-primary">Save Entry</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
