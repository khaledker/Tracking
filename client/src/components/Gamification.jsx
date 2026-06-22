import { useState } from 'react'
import {
  Award, Trophy, Zap, Flame, Sparkles, Star, Crown,
  Gift, Plus, Trash2, Target, CheckCircle, Layers,
  Brain, Dumbbell, BookOpen
} from 'lucide-react'
import { api } from '../api'

const achievementIcons = {
  trophy: Trophy, star: Star, crown: Crown, flame: Flame,
  sparkles: Sparkles, award: Award, 'check-circle': CheckCircle,
  layers: Layers, brain: Brain, dumbbell: Dumbbell, book: BookOpen,
  target: Target,
}

function getIcon(name) {
  const icon = achievementIcons[name]
  return icon || Award
}

export default function Gamification({ data, loading, onRefresh }) {
  const { rewards, achievements, analytics } = data
  const [showRewardForm, setShowRewardForm] = useState(false)
  const [rewardForm, setRewardForm] = useState({ name: '', description: '', cost: 100 })
  const [claiming, setClaiming] = useState(null)

  const xp = analytics?.xp || 0
  const level = analytics?.level || 1

  const handleCreateReward = async () => {
    if (!rewardForm.name.trim()) return
    await api.rewards.create(rewardForm)
    setShowRewardForm(false)
    setRewardForm({ name: '', description: '', cost: 100 })
    onRefresh()
  }

  const handleClaim = async (id) => {
    setClaiming(id)
    try {
      await api.rewards.claim(id)
      onRefresh()
    } catch (e) {
      alert(e.message)
    }
    setClaiming(null)
  }

  const handleDeleteReward = async (id) => {
    await api.rewards.delete(id)
    onRefresh()
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>

  const nextLevelXp = level * level * 100
  const xpPct = Math.min(100, (xp / nextLevelXp) * 100)

  const unlockedAchievements = achievements.filter(a => a.unlocked_at)
  const lockedAchievements = achievements.filter(a => !a.unlocked_at)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gamification</h1>
          <p className="text-gray-500 text-sm mt-1">Level up your habit journey</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-3xl font-bold text-white">{level}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full w-7 h-7 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-xl font-bold text-white">Level {level}</h3>
              <span className="text-sm text-gray-400">{xp} XP</span>
            </div>
            <div className="h-2.5 bg-white/[0.06] rounded-full overflow-hidden mb-1">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${xpPct}%` }} />
            </div>
            <p className="text-xs text-gray-600">{xp} / {nextLevelXp} XP to next level</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-400">{analytics?.maxStreak || 0}</div>
              <div className="text-xs text-gray-500 flex items-center gap-1">
                <Flame className="w-3 h-3" /> Best Streak
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{unlockedAchievements.length}</div>
              <div className="text-xs text-gray-500 flex items-center gap-1">
                <Award className="w-3 h-3" /> Achievements
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-400">{analytics?.totalLogs || 0}</div>
              <div className="text-xs text-gray-500 flex items-center gap-1">
                <Target className="w-3 h-3" /> Total Logs
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold text-white text-sm mb-4 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Achievements ({unlockedAchievements.length})
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {unlockedAchievements.map(a => {
            const Icon = getIcon(a.icon)
            return (
              <div key={a.id} className="glass p-3 rounded-xl flex items-center gap-3 border border-white/[0.06]">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{a.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">{a.description}</p>
                </div>
              </div>
            )
          })}
          {unlockedAchievements.length === 0 && (
            <p className="text-sm text-gray-600 col-span-full text-center py-4">Complete habits to earn achievements!</p>
          )}
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white text-sm flex items-center gap-2">
            <Gift className="w-4 h-4 text-purple-400" />
            Rewards ({xp} XP available)
          </h3>
          <button onClick={() => setShowRewardForm(true)} className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3">
            <Plus className="w-3 h-3" />
            Add Reward
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {rewards.map(r => (
            <div key={r.id} className={`glass p-4 rounded-xl border ${r.claimed ? 'border-emerald-500/10 opacity-60' : 'border-white/[0.06]'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-purple-400" />
                </div>
                {!r.claimed && (
                  <button onClick={() => handleDeleteReward(r.id)} className="text-gray-600 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <h4 className="text-sm font-medium text-white mb-1">{r.name}</h4>
              {r.description && <p className="text-xs text-gray-500 mb-3">{r.description}</p>}
              <div className="flex items-center justify-between">
                <span className="text-xs flex items-center gap-1 text-indigo-400">
                  <Zap className="w-3 h-3" />
                  {r.cost} XP
                </span>
                {r.claimed ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Claimed
                  </span>
                ) : (
                  <button
                    onClick={() => handleClaim(r.id)}
                    disabled={xp < r.cost || claiming === r.id}
                    className={`text-xs py-1.5 px-3 rounded-lg font-medium transition-all ${
                      xp >= r.cost
                        ? 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border border-indigo-500/30'
                        : 'bg-white/[0.04] text-gray-600 border border-white/[0.06] cursor-not-allowed'
                    }`}
                  >
                    {claiming === r.id ? '...' : 'Claim'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {rewards.length === 0 && (
            <p className="text-sm text-gray-600 col-span-full text-center py-4">No rewards yet. Create one to motivate yourself!</p>
          )}
        </div>
      </div>

      {showRewardForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowRewardForm(false)}>
          <div className="glass-card p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-white mb-4">Create Reward</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Name</label>
                <input value={rewardForm.name} onChange={e => setRewardForm({...rewardForm, name: e.target.value})} placeholder="e.g. Watch a movie" className="w-full" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Description</label>
                <textarea value={rewardForm.description} onChange={e => setRewardForm({...rewardForm, description: e.target.value})} placeholder="What's the reward?" rows={2} className="w-full" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">XP Cost</label>
                <input type="number" value={rewardForm.cost} onChange={e => setRewardForm({...rewardForm, cost: parseInt(e.target.value) || 100})} className="w-full" min="1" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button onClick={() => setShowRewardForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleCreateReward} className="btn-primary">Create Reward</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
