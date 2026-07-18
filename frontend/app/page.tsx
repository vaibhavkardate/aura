'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, Flame, Plus, Heart, ShieldAlert, 
  MessageSquare, BarChart3, Clock, CheckCircle2, RefreshCw 
} from 'lucide-react';
import HabitCard from '../components/HabitCard';
import { apiConfig } from '../lib/apiConfig';

// Initial mocks for standalone demo (graceful fallback)
const INITIAL_HABITS = [
  { id: '1', target_habit: 'Doomscrolling', core_triggers: ['bored', 'anxious', 'night'], daily_goal_minutes: 20 },
  { id: '2', target_habit: 'Vaping', core_triggers: ['stressed', 'socializing', 'work'], daily_goal_minutes: 5 },
  { id: '3', target_habit: 'Excessive Gaming', core_triggers: ['lonely', 'avoidance'], daily_goal_minutes: 60 }
];

const INITIAL_LOGS = [
  { id: '1', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), behavior_type: 'Doomscrolling', duration_metric: 45, emotional_state_pre: 'Bored' },
  { id: '2', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), behavior_type: 'Vaping', duration_metric: 3, emotional_state_pre: 'Stressed' }
];

export default function Dashboard() {
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [stats, setStats] = useState({
    total_logs: 2,
    total_duration: 48,
    average_duration: 24.0,
    emotions_breakdown: [
      { emotion: 'Bored', count: 1 },
      { emotion: 'Stressed', count: 1 }
    ]
  });

  // State for Create Habit Form
  const [newHabit, setNewHabit] = useState({
    target_habit: '',
    core_triggers: '',
    daily_goal_minutes: 15
  });

  // State for Log Behavior Form
  const [newLog, setNewLog] = useState({
    behavior_type: 'Doomscrolling',
    duration_metric: 10,
    emotional_state_pre: 'Anxious'
  });

  const [apiConnected, setApiConnected] = useState(false);
  const [email, setEmail] = useState('demo@aura.io');
  const [showLogModal, setShowLogModal] = useState(false);
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Fetch data from backend api
  const fetchData = async () => {
    try {
      // Setup demo auth on start
      const authRes = await fetch(apiConfig.endpoints.auth, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!authRes.ok) return;

      const habitsRes = await fetch(`${apiConfig.endpoints.habits}?email=${email}`);
      const logsRes = await fetch(`${apiConfig.endpoints.logs}?email=${email}`);
      const statsRes = await fetch(`${apiConfig.endpoints.stats}?email=${email}`);

      if (habitsRes.ok && logsRes.ok && statsRes.ok) {
        const habitsData = await habitsRes.json();
        const logsData = await logsRes.json();
        const statsData = await statsRes.json();

        if (habitsData.length > 0) setHabits(habitsData);
        setLogs(logsData);
        setStats(statsData);
        setApiConnected(true);
      }
    } catch (e) {
      console.warn("Backend API not running. Using fallback high-fidelity mocks.", e);
      setApiConnected(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [email]);

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    const triggersArray = newHabit.core_triggers
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const payload = {
      target_habit: newHabit.target_habit,
      core_triggers: triggersArray,
      daily_goal_minutes: Number(newHabit.daily_goal_minutes)
    };

    if (apiConnected) {
      try {
        const res = await fetch(`${apiConfig.endpoints.habits}?email=${email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          fetchData();
          setShowHabitModal(false);
          setNewHabit({ target_habit: '', core_triggers: '', daily_goal_minutes: 15 });
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      // Mock update
      const mockHab = {
        id: String(habits.length + 1),
        user_id: 'mock-user-uuid',
        created_at: new Date().toISOString(),
        ...payload
      };
      setHabits([mockHab, ...habits]);
      setShowHabitModal(false);
      setNewHabit({ target_habit: '', core_triggers: '', daily_goal_minutes: 15 });
      triggerStatusMessage('Habit Profile Added Locally!');
    }
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      behavior_type: newLog.behavior_type,
      duration_metric: Number(newLog.duration_metric),
      emotional_state_pre: newLog.emotional_state_pre
    };

    if (apiConnected) {
      try {
        const res = await fetch(`${apiConfig.endpoints.logs}?email=${email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          fetchData();
          setShowLogModal(false);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      // Mock update
      const mockLogEntry = {
        id: String(logs.length + 1),
        timestamp: new Date().toISOString(),
        user_id: 'mock-user-uuid',
        created_at: new Date().toISOString(),
        ...payload
      };
      const updatedLogs = [mockLogEntry, ...logs];
      setLogs(updatedLogs);
      
      // Update local stats
      const totalL = updatedLogs.length;
      const totalD = updatedLogs.reduce((acc, curr) => acc + curr.duration_metric, 0);
      
      const emotionsMap: Record<string, number> = {};
      updatedLogs.forEach((l) => {
        emotionsMap[l.emotional_state_pre] = (emotionsMap[l.emotional_state_pre] || 0) + 1;
      });
      const emotionsBreakdown = Object.entries(emotionsMap).map(([emotion, count]) => ({ emotion, count }));

      setStats({
        total_logs: totalL,
        total_duration: totalD,
        average_duration: Number((totalD / totalL).toFixed(1)),
        emotions_breakdown: emotionsBreakdown
      });
      
      setShowLogModal(false);
      triggerStatusMessage('Behavior Logged Successfully!');
    }
  };

  const triggerStatusMessage = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header Panel */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-teal-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={14} /> Aura Space
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${apiConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
              {apiConnected ? 'API Connected' : 'Sandbox Fallback Mode'}
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight font-outfit text-white leading-none">
            Your Habit <span className="animate-shimmer">Interventions</span>
          </h1>
          <p className="text-aura-slate text-sm sm:text-base mt-2 max-w-xl">
            Intelligent nudges, cognitive reframing, and urge-surfing strategies for sustainable lifestyle transformations.
          </p>
        </div>

        {/* Action Controls & Email Configuration */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-white/5 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-aura-slate">
            <span className="font-semibold text-purple-400">User Profile:</span>
            <input 
              type="text" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="bg-transparent text-white focus:outline-none w-32 border-b border-purple-500/30 hover:border-purple-500/70"
            />
          </div>
          <button 
            onClick={() => setShowLogModal(true)}
            className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:shadow-[0_0_20px_rgba(139,92,246,0.25)] text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-sm"
          >
            <Plus size={16} /> Log Slip/Habit
          </button>
        </div>
      </header>

      {/* Toast Alert */}
      {statusMessage && (
        <div className="fixed bottom-5 right-5 bg-teal-500 border border-teal-400 text-white font-bold px-6 py-4 rounded-xl shadow-2xl flex items-center gap-2 z-50 animate-bounce">
          <CheckCircle2 size={18} /> {statusMessage}
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        
        {/* Left 2 Cols: Target Habits & Progress logs */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Active Habits Section */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold font-outfit text-white tracking-wide">
                Target Habit Profiles
              </h2>
              <button 
                onClick={() => setShowHabitModal(true)}
                className="text-xs text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1.5"
              >
                <Plus size={14} /> Add Profile
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {habits.map((habit) => (
                <HabitCard key={habit.id} habit={habit} />
              ))}
            </div>
          </div>

          {/* Quick Grounding & CBT Nudges Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Casual CBT Coach Card */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    CBT AI Therapy
                  </span>
                  <MessageSquare size={18} className="text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-white font-outfit mb-2">Cognitive Reframing</h3>
                <p className="text-xs text-aura-slate leading-relaxed">
                  Reflect on today's triggers, trace thoughts, and rewrite responses with Aura's supportive clinical CBT module.
                </p>
              </div>
              <Link 
                href="/chat"
                className="mt-6 w-full text-center bg-white/5 hover:bg-white/10 text-white font-bold py-2.5 px-4 rounded-xl border border-white/5 transition-all text-xs inline-block"
              >
                Start AI Check-in
              </Link>
            </div>

            {/* Emergency SOS Wave surfing */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border-rose-500/20 hover:border-rose-500/40 transition-all duration-300 group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Urgent Intervention
                  </span>
                  <ShieldAlert size={18} className="text-rose-400 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold text-white font-outfit mb-2">Active Urge / Cravings</h3>
                <p className="text-xs text-aura-slate leading-relaxed">
                  Experiencing a heavy trigger? Launch the SOS urge surfing console now. Includes paced breathing and wave visualizers.
                </p>
              </div>
              <Link 
                href="/sos"
                className="mt-6 w-full text-center bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-bold py-2.5 px-4 rounded-xl border border-rose-500/20 transition-all text-xs inline-block"
              >
                ⚠️ Trigger SOS Grounding
              </Link>
            </div>

          </div>

        </div>

        {/* Right 1 Col: Statistics, Insights, Recent Slips */}
        <div className="space-y-8">
          
          {/* Stats Analytics Widget */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold font-outfit text-white mb-6 flex items-center gap-2">
              <BarChart3 size={18} className="text-purple-400" /> Behavioral Analytics
            </h3>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
                <span className="text-[10px] text-aura-slate uppercase tracking-wider font-bold block mb-1">
                  Total Slips
                </span>
                <span className="text-2xl font-extrabold text-white">{stats.total_logs}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
                <span className="text-[10px] text-aura-slate uppercase tracking-wider font-bold block mb-1">
                  Total Delay/Duration
                </span>
                <span className="text-2xl font-extrabold text-white">{stats.total_duration}m</span>
              </div>
            </div>

            {/* Emotional triggers breakdown */}
            <div>
              <span className="text-xs text-aura-slate uppercase tracking-widest font-semibold block mb-3.5">
                Emotional Triggers Pre-Slip
              </span>
              <div className="space-y-2.5">
                {stats.emotions_breakdown.length === 0 ? (
                  <p className="text-xs text-aura-slate italic">No logs submitted yet.</p>
                ) : (
                  stats.emotions_breakdown.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-purple-300 font-medium">{item.emotion}</span>
                      <div className="flex items-center gap-3 w-1/2">
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-purple-500 h-full rounded-full" 
                            style={{ width: `${(item.count / (stats.total_logs || 1)) * 100}%` }}
                          />
                        </div>
                        <span className="font-semibold text-white">{item.count}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent logs details */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold font-outfit text-white mb-4 flex items-center gap-2">
              <Clock size={18} className="text-purple-400" /> Recent Activities
            </h3>
            <div className="space-y-4">
              {logs.length === 0 ? (
                <p className="text-xs text-aura-slate italic text-center py-4">Nothing logged recently.</p>
              ) : (
                logs.slice(0, 3).map((log) => (
                  <div key={log.id} className="border-b border-white/5 pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-sm font-bold text-white">{log.behavior_type}</span>
                      <span className="text-[10px] text-aura-slate">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-aura-slate flex items-center gap-2">
                      Duration: <span className="text-purple-300 font-bold">{log.duration_metric} mins</span> | Emotion: <span className="text-teal-300">{log.emotional_state_pre}</span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* --- Log Slip Modal --- */}
      {showLogModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-panel p-8 rounded-3xl max-w-md w-full border-purple-500/25">
            <h3 className="text-2xl font-bold font-outfit text-white mb-2">Log Current Habit/Slip</h3>
            <p className="text-xs text-aura-slate mb-6">Honesty is the foundation of CBT. Keep logs to discover pattern triggers.</p>
            
            <form onSubmit={handleCreateLog} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Target Habit</label>
                <select 
                  value={newLog.behavior_type}
                  onChange={(e) => setNewLog({ ...newLog, behavior_type: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500"
                >
                  {habits.map((h) => (
                    <option key={h.id} value={h.target_habit} className="bg-aura-dark text-white">{h.target_habit}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Duration / Count (mins)</label>
                <input 
                  type="number"
                  value={newLog.duration_metric}
                  onChange={(e) => setNewLog({ ...newLog, duration_metric: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Emotional State (Pre-Slip)</label>
                <select 
                  value={newLog.emotional_state_pre}
                  onChange={(e) => setNewLog({ ...newLog, emotional_state_pre: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500"
                >
                  {['Anxious', 'Bored', 'Stressed', 'Lonely', 'Tired', 'Restless', 'Socializing'].map((e) => (
                    <option key={e} value={e} className="bg-aura-dark text-white">{e}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl text-sm transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold py-3 rounded-xl text-sm hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all"
                >
                  Submit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Add Habit Profile Modal --- */}
      {showHabitModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel p-8 rounded-3xl max-w-md w-full border-purple-500/25">
            <h3 className="text-2xl font-bold font-outfit text-white mb-2">Create Habit Profile</h3>
            <p className="text-xs text-aura-slate mb-6">Build a template for tracking behavior triggers and boundaries.</p>
            
            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Habit Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Doomscrolling"
                  value={newHabit.target_habit}
                  onChange={(e) => setNewHabit({ ...newHabit, target_habit: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Core Triggers (Comma Separated)</label>
                <input 
                  type="text"
                  placeholder="bored, lonely, work stress"
                  value={newHabit.core_triggers}
                  onChange={(e) => setNewHabit({ ...newHabit, core_triggers: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aura-slate uppercase tracking-wider mb-2">Daily Threshold limit (minutes)</label>
                <input 
                  type="number"
                  value={newHabit.daily_goal_minutes}
                  onChange={(e) => setNewHabit({ ...newHabit, daily_goal_minutes: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowHabitModal(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl text-sm transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold py-3 rounded-xl text-sm hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all"
                >
                  Create Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-aura-slate flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-white/5 pt-6">
        <p>&copy; 2026 Aura Systems. Hyper-Personalized Behavioral Interventions.</p>
        <div className="flex gap-4">
          <Link href="/chat" className="hover:text-purple-400 font-semibold transition-all">Casual Chat</Link>
          <Link href="/sos" className="hover:text-rose-400 font-semibold transition-all">⚠️ SOS Urge Surfer</Link>
        </div>
      </footer>

    </div>
  );
}
