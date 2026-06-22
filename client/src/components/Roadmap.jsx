import { useState, useEffect } from 'react'
import {
  Check, ChevronDown, ChevronRight, GraduationCap,
  Trophy, Flag, Plus, Edit3, Trash2, X, Save
} from 'lucide-react'
import { api } from '../api'

const phaseColors = [
  { bg: 'from-indigo-500/20 to-indigo-600/10', color: 'text-indigo-400' },
  { bg: 'from-purple-500/20 to-purple-600/10', color: 'text-purple-400' },
  { bg: 'from-blue-500/20 to-blue-600/10', color: 'text-blue-400' },
  { bg: 'from-emerald-500/20 to-emerald-600/10', color: 'text-emerald-400' },
  { bg: 'from-amber-500/20 to-amber-600/10', color: 'text-amber-400' },
  { bg: 'from-rose-500/20 to-rose-600/10', color: 'text-rose-400' },
  { bg: 'from-sky-500/20 to-sky-600/10', color: 'text-sky-400' },
  { bg: 'from-teal-500/20 to-teal-600/10', color: 'text-teal-400' },
  { bg: 'from-orange-500/20 to-orange-600/10', color: 'text-orange-400' },
  { bg: 'from-pink-500/20 to-pink-600/10', color: 'text-pink-400' },
]

export default function Roadmap({ data, loading, onRefresh }) {
  const [expandedPhases, setExpandedPhases] = useState({})
  const [phases, setPhases] = useState([])
  const [editMode, setEditMode] = useState(false)
  const [editingPhase, setEditingPhase] = useState(null)
  const [editingItem, setEditingItem] = useState(null)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    if (data.phases?.length) {
      setPhases(data.phases.map(p => ({
        ...p,
        items: p.items.map(i => ({ ...i })),
      })))
    }
  }, [data.phases])

  if (loading && !phases.length) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
  }

  const toggleExpand = (id) => {
    setExpandedPhases(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleToggleItem = async (phaseId, itemId) => {
    setPhases(prev => prev.map(p => {
      if (p.id !== phaseId) return p
      const newItems = p.items.map(i => {
        if (i.id !== itemId) return i
        return { ...i, checked: !i.checked }
      })
      return { ...p, items: newItems, checkedItems: newItems.filter(i => i.checked).length }
    }))
    await api.phases.toggleItem(phaseId, itemId)
  }

  const handlePassTest = async (phaseId) => {
    setPhases(prev => prev.map(p => {
      if (p.id !== phaseId) return p
      return { ...p, test_passed: 1 }
    }))
    await api.phases.passTest(phaseId)
  }

  // Phase CRUD
  const startEditPhase = (phase) => {
    setEditingPhase(phase.id)
    setEditForm({ label: phase.label, description: phase.description, test_question: phase.test_question })
  }

  const cancelEditPhase = () => {
    setEditingPhase(null)
    setEditForm({})
  }

  const saveEditPhase = async (phaseId) => {
    await api.phases.update(phaseId, editForm)
    setPhases(prev => prev.map(p => p.id === phaseId ? { ...p, ...editForm } : p))
    setEditingPhase(null)
    setEditForm({})
  }

  const deletePhase = async (phaseId) => {
    if (!confirm('Delete this phase and all its items?')) return
    await api.phases.delete(phaseId)
    setPhases(prev => prev.filter(p => p.id !== phaseId))
  }

  const addPhase = async () => {
    const order = phases.length
    const res = await api.phases.create({ label: 'New Phase', description: '', test_question: '', phase_order: order })
    setPhases(prev => [...prev, {
      id: res.id, label: 'New Phase', description: '', test_question: '',
      phase_order: order, items: [], totalItems: 0, checkedItems: 0, test_passed: 0
    }])
    setExpandedPhases(prev => ({ ...prev, [res.id]: true }))
  }

  // Item CRUD
  const startEditItem = (phaseId, item) => {
    setEditingItem(`${phaseId}-${item.id}`)
    setEditForm({ description: item.description })
  }

  const cancelEditItem = () => {
    setEditingItem(null)
    setEditForm({})
  }

  const saveEditItem = async (phaseId, itemId) => {
    await api.phases.updateItem(phaseId, itemId, editForm)
    setPhases(prev => prev.map(p => {
      if (p.id !== phaseId) return p
      return { ...p, items: p.items.map(i => i.id === itemId ? { ...i, ...editForm } : i) }
    }))
    setEditingItem(null)
    setEditForm({})
  }

  const deleteItem = async (phaseId, itemId) => {
    if (!confirm('Delete this item?')) return
    await api.phases.deleteItem(phaseId, itemId)
    setPhases(prev => prev.map(p => {
      if (p.id !== phaseId) return p
      const newItems = p.items.filter(i => i.id !== itemId)
      return { ...p, items: newItems, totalItems: newItems.length, checkedItems: newItems.filter(i => i.checked).length }
    }))
  }

  const addItem = async (phaseId) => {
    const res = await api.phases.addItem(phaseId, { description: 'New item', item_order: 0 })
    setPhases(prev => prev.map(p => {
      if (p.id !== phaseId) return p
      const newItems = [...p.items, { id: res.id, phase_id: phaseId, description: 'New item', item_order: 0, checked: false }]
      return { ...p, items: newItems, totalItems: newItems.length }
    }))
  }

  const totalItems = phases.reduce((sum, p) => sum + (p.totalItems || p.items?.length || 0), 0)
  const checkedItems = phases.reduce((sum, p) => sum + (p.checkedItems || 0), 0)
  const testsPassed = phases.filter(p => p.test_passed).length
  const overallPct = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">ITAM Roadmap</h1>
          <p className="text-gray-500 text-sm mt-1">Master your ITAM project step by step</p>
        </div>
        <button
          onClick={() => { setEditMode(!editMode); setEditingPhase(null); setEditingItem(null); setEditForm({}) }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
            editMode ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/[0.06] text-gray-300 border border-white/[0.08] hover:bg-white/[0.1]'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          {editMode ? 'Done Editing' : 'Edit'}
        </button>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white text-sm">Overall Progress</h3>
          <span className="text-indigo-400 font-bold text-sm">{overallPct}%</span>
        </div>
        <div className="h-2.5 bg-white/[0.06] rounded-full overflow-hidden mb-4">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${overallPct}%` }} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div>
            <div className="text-xl font-bold text-white">{checkedItems}/{totalItems}</div>
            <div className="text-xs text-gray-500">Items Done</div>
          </div>
          <div>
            <div className="text-xl font-bold text-emerald-400">{testsPassed}/{phases.length}</div>
            <div className="text-xs text-gray-500">Tests Passed</div>
          </div>
          <div>
            <div className="text-xl font-bold text-amber-400">{overallPct}%</div>
            <div className="text-xs text-gray-500">Mastery</div>
          </div>
          <div>
            <div className="text-xl font-bold text-purple-400">{phases.filter(p => p.checkedItems === (p.totalItems || p.items?.length || 0)).length}</div>
            <div className="text-xs text-gray-500">Phases Complete</div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {phases.map((phase, idx) => {
          const colors = phaseColors[idx % phaseColors.length]
          const isExpanded = expandedPhases[phase.id]
          const items = phase.items || []
          const checkedCount = phase.checkedItems || 0
          const totalCount = phase.totalItems || items.length
          const phasePct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0
          const isComplete = checkedCount === totalCount && totalCount > 0
          const isEditing = editingPhase === phase.id

          return (
            <div key={phase.id} className="glass-card overflow-hidden">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleExpand(phase.id)}
                  className="flex-1 flex items-center gap-4 p-4 text-left hover:bg-white/[0.02] transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                    <GraduationCap className={`w-5 h-5 ${colors.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    {isEditing && editMode ? (
                      <input
                        className="w-full bg-white/[0.06] rounded px-2 py-1 text-sm text-white border border-white/[0.1] outline-none focus:border-indigo-400/50"
                        value={editForm.label}
                        onChange={e => setEditForm(prev => ({ ...prev, label: e.target.value }))}
                        placeholder="Phase label"
                      />
                    ) : (
                      <h3 className="font-semibold text-white text-sm">{phase.label}</h3>
                    )}
                    {isEditing && editMode ? (
                      <input
                        className="w-full bg-white/[0.06] rounded px-2 py-1 text-xs text-gray-300 border border-white/[0.1] outline-none focus:border-indigo-400/50 mt-1"
                        value={editForm.description}
                        onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Phase description"
                      />
                    ) : (
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{phase.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className={`text-xs font-semibold ${isComplete ? 'text-emerald-400' : colors.color}`}>
                        {checkedCount}/{totalCount}
                      </div>
                      <div className="text-[10px] text-gray-600">{phasePct}%</div>
                    </div>
                    <div className="w-16 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${isComplete ? 'from-emerald-400 to-emerald-500' : 'from-indigo-400 to-purple-500'}`}
                        style={{ width: `${phasePct}%` }}
                      />
                    </div>
                    {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
                  </div>
                </button>
                {editMode && (
                  <div className="flex items-center gap-1 pr-3">
                    {isEditing ? (
                      <>
                        <button onClick={() => saveEditPhase(phase.id)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-400 transition-all" title="Save">
                          <Save className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={cancelEditPhase} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-gray-400 transition-all" title="Cancel">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEditPhase(phase)} className="p-1.5 rounded-lg hover:bg-indigo-500/10 text-indigo-400 transition-all" title="Edit phase">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => deletePhase(phase.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 transition-all" title="Delete phase">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {isExpanded && (
                <div className="border-t border-white/[0.06] px-4 py-3 space-y-2 animate-fade-in">
                  {items.map((item) => {
                    const isItemEditing = editingItem === `${phase.id}-${item.id}`
                    return (
                      <div key={item.id} className="flex items-center gap-3 py-1.5 group">
                        <button
                          onClick={() => handleToggleItem(phase.id, item.id)}
                          className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            item.checked
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                              : 'border-white/[0.15] hover:border-indigo-400/50'
                          }`}
                        >
                          {item.checked && <Check className="w-3 h-3" />}
                        </button>
                        {isItemEditing && editMode ? (
                          <input
                            className="flex-1 bg-white/[0.06] rounded px-2 py-1 text-sm text-gray-300 border border-white/[0.1] outline-none focus:border-indigo-400/50"
                            value={editForm.description}
                            onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Item description"
                            autoFocus
                          />
                        ) : (
                          <span className={`text-sm flex-1 ${item.checked ? 'text-gray-400 line-through' : 'text-gray-300'}`}>
                            {item.description}
                          </span>
                        )}
                        {editMode && (
                          <div className="flex items-center gap-0.5">
                            {isItemEditing ? (
                              <>
                                <button onClick={() => saveEditItem(phase.id, item.id)} className="p-1 rounded hover:bg-emerald-500/10 text-emerald-400 transition-all" title="Save">
                                  <Save className="w-3 h-3" />
                                </button>
                                <button onClick={cancelEditItem} className="p-1 rounded hover:bg-white/[0.06] text-gray-400 transition-all" title="Cancel">
                                  <X className="w-3 h-3" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => startEditItem(phase.id, item)} className="p-1 rounded hover:bg-indigo-500/10 text-indigo-400 opacity-0 group-hover:opacity-100 transition-all" title="Edit item">
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button onClick={() => deleteItem(phase.id, item.id)} className="p-1 rounded hover:bg-rose-500/10 text-rose-400 opacity-0 group-hover:opacity-100 transition-all" title="Delete item">
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {editMode && (
                    <button
                      onClick={() => addItem(phase.id)}
                      className="w-full py-2 mt-1 rounded-lg border border-dashed border-white/[0.1] text-xs text-gray-500 hover:text-indigo-400 hover:border-indigo-400/30 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3 h-3" /> Add Item
                    </button>
                  )}

                  <div className="border-t border-white/[0.06] pt-3 mt-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        phase.test_passed
                          ? 'bg-purple-500/20 border-purple-500/40 text-purple-400'
                          : 'border-white/[0.15]'
                      }`}>
                        {phase.test_passed ? <Trophy className="w-3 h-3" /> : <Flag className="w-3 h-3 text-gray-600" />}
                      </div>
                      <div className="flex-1">
                        {isEditing && editMode ? (
                          <input
                            className="w-full bg-white/[0.06] rounded px-2 py-1 text-sm text-gray-300 border border-white/[0.1] outline-none focus:border-indigo-400/50"
                            value={editForm.test_question}
                            onChange={e => setEditForm(prev => ({ ...prev, test_question: e.target.value }))}
                            placeholder="Test question"
                          />
                        ) : (
                          <>
                            <p className="text-xs text-gray-400 font-medium mb-1">Test:</p>
                            <p className="text-sm text-gray-300">{phase.test_question}</p>
                          </>
                        )}
                        {!editMode && (
                          <button
                            onClick={() => handlePassTest(phase.id)}
                            className={`mt-2 text-xs py-1.5 px-3 rounded-lg font-medium transition-all ${
                              phase.test_passed
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
                            }`}
                          >
                            {phase.test_passed ? '✓ Passed' : 'Mark as Passed'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {editMode && (
          <button
            onClick={addPhase}
            className="w-full py-3 rounded-xl border-2 border-dashed border-white/[0.08] text-sm text-gray-500 hover:text-indigo-400 hover:border-indigo-400/30 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Phase
          </button>
        )}
      </div>
    </div>
  )
}
