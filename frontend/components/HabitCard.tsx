import React from 'react';
import { Target, AlertTriangle, Clock } from 'lucide-react';

interface HabitProps {
  habit: {
    id: string;
    target_habit: string;
    core_triggers: string[];
    daily_goal_minutes: number;
  };
}

export default function HabitCard({ habit }: HabitProps) {
  return (
    <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between h-full relative overflow-hidden group">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all duration-300" />
      
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/15 rounded-xl text-purple-400">
              <Target size={20} />
            </div>
            <h3 className="text-xl font-bold font-outfit text-white tracking-wide">
              {habit.target_habit}
            </h3>
          </div>
        </div>

        {/* Triggers Section */}
        <div className="mb-6">
          <span className="text-xs text-aura-slate uppercase tracking-widest font-semibold flex items-center gap-1.5 mb-2.5">
            <AlertTriangle size={12} className="text-amber-500" /> Core Triggers
          </span>
          <div className="flex flex-wrap gap-1.5">
            {habit.core_triggers.map((trigger, idx) => (
              <span
                key={idx}
                className="text-xs bg-white/5 border border-white/5 text-purple-300 px-3 py-1 rounded-full font-medium"
              >
                {trigger}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Goal Progress */}
      <div className="mt-auto pt-4 border-t border-white/5">
        <div className="flex justify-between items-center text-sm mb-2 text-aura-slate">
          <span className="flex items-center gap-1.5"><Clock size={14} /> Limit Goal</span>
          <span className="font-semibold text-purple-300">{habit.daily_goal_minutes} mins / day</span>
        </div>
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-teal-500 h-full rounded-full transition-all duration-500"
            style={{ width: '65%' }} # Visual progress representation
          />
        </div>
      </div>
    </div>
  );
}
