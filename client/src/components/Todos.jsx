import { useState } from 'react'
import {
  Plus, Trash2, Check, Circle, Flag, Calendar,
  AlertCircle, ArrowUpCircle, ArrowDownCircle
} from 'lucide-react'
import { api } from '../api'
import { format, parseISO } from 'date-fns'

const priorities = {
  high: { label: 'High', icon: ArrowUpCircle, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  medium: { label: 'Medium', icon: AlertCircle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  low: { label: 'Low', icon: ArrowDownCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
}

export default function Todos({ data, loading, onRefresh }) {
  const { todos, habits } = data
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_date: '', habit_id: '' })

  const handleCreate = async () => {
    if (!form.title.trim()) return
    await api.todos.create(form)
    setShowForm(false)
    setForm({ title: '', description: '', priority: 'medium', due_date: '', habit_id: '' })
    onRefresh()
  }

  const handleToggle = async (todo) => {
    await api.todos.update(todo.id, { completed: todo.completed ? 0 : 1 })
    onRefresh()
  }

  const handleDelete = async (id) => {
    await api.todos.delete(id)
    onRefresh()
  }

  const activeTodos = todos.filter(t => !t.completed)
  const doneTodos = todos.filter(t => t.completed)

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-gray-500 text-sm mt-1">{activeTodos.length} active · {doneTodos.length} completed</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      <div className="space-y-2">
        {activeTodos.map(todo => {
          const prio = priorities[todo.priority] || priorities.medium
          const PrioIcon = prio.icon
          return (
            <div key={todo.id} className="glass-card p-4 group flex items-center gap-4">
              <button onClick={() => handleToggle(todo)}
                className="w-5 h-5 rounded-lg border-2 border-white/[0.15] flex items-center justify-center hover:border-indigo-400 transition-all flex-shrink-0">
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">{todo.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-xs flex items-center gap-1 ${prio.color}`}>
                    <PrioIcon className="w-3 h-3" />
                    {prio.label}
                  </span>
                  {todo.due_date && (
                    <span className="text-xs text-gray-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(parseISO(todo.due_date), 'MMM d')}
                    </span>
                  )}
                  {todo.habit_id && (
                    <span className="text-xs text-indigo-400">{habits.find(h => h.id === todo.habit_id)?.name || 'Related'}</span>
                  )}
                </div>
              </div>
              <button onClick={() => handleDelete(todo.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}
        {activeTodos.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <Check className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">All caught up! No active tasks.</p>
          </div>
        )}
      </div>

      {doneTodos.length > 0 && (
        <>
          <h3 className="text-sm font-medium text-gray-500 pt-2">Completed</h3>
          <div className="space-y-2">
            {doneTodos.map(todo => (
              <div key={todo.id} className="glass-card p-4 flex items-center gap-4 opacity-60">
                <button onClick={() => handleToggle(todo)}
                  className="w-5 h-5 rounded-lg bg-emerald-500/20 border-2 border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-emerald-400" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-400 line-through">{todo.title}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="glass-card p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">New Task</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="What needs to be done?" className="w-full" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Optional details..." rows={2} className="w-full" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Due Date</label>
                  <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="w-full" />
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Link to Habit (optional)</label>
                <select value={form.habit_id} onChange={e => setForm({...form, habit_id: e.target.value})} className="w-full">
                  <option value="">None</option>
                  {habits.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleCreate} className="btn-primary">Create Task</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
