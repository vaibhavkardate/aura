'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function BreathCircle() {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [timer, setTimer] = useState(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          // Switch phase
          if (phase === 'Inhale') {
            setPhase('Hold');
            return 4;
          } else if (phase === 'Hold') {
            setPhase('Exhale');
            return 4;
          } else {
            setPhase('Inhale');
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase]);

  const getPhaseStyles = () => {
    if (phase === 'Inhale') {
      return {
        scale: 'scale-[1.5]',
        color: 'from-purple-500/80 to-indigo-500/80 shadow-[0_0_50px_rgba(168,85,247,0.4)]',
        guide: 'Inhale slowly through your nose...'
      };
    } else if (phase === 'Hold') {
      return {
        scale: 'scale-[1.5]',
        color: 'from-purple-600 to-teal-500/80 shadow-[0_0_60px_rgba(6,182,212,0.4)]',
        guide: 'Hold your breath and pause...'
      };
    } else {
      return {
        scale: 'scale-100',
        color: 'from-teal-500/70 to-blue-600/70 shadow-[0_0_30px_rgba(59,130,246,0.2)]',
        guide: 'Exhale slowly through your mouth...'
      };
    }
  };

  const style = getPhaseStyles();

  return (
    <div className="flex flex-col items-center justify-center p-8 glass-panel rounded-3xl max-w-sm w-full mx-auto relative overflow-hidden">
      <div className="absolute top-3 right-3 text-teal-400 animate-pulse">
        <Sparkles size={16} />
      </div>

      <h3 className="text-xl font-bold font-outfit text-white mb-6 text-center tracking-wide">
        Grounding Breathing Guide
      </h3>

      {/* Pulsing Breathing Circle */}
      <div className="h-60 flex items-center justify-center">
        <div
          className={`w-36 h-36 rounded-full bg-gradient-to-tr ${style.color} ${style.scale} transition-all duration-[4000ms] cubic-bezier(0.4, 0, 0.2, 1) flex flex-col items-center justify-center text-white`}
        >
          <span className="text-3xl font-extrabold font-outfit text-white tracking-widest leading-none drop-shadow-md">
            {timer}
          </span>
          <span className="text-[10px] font-bold tracking-widest uppercase mt-1 opacity-70">
            seconds
          </span>
        </div>
      </div>

      {/* Guide details */}
      <div className="mt-8 text-center min-h-[50px]">
        <p className="text-lg font-semibold text-teal-300 font-outfit transition-all duration-500">
          {phase.toUpperCase()}
        </p>
        <p className="text-sm text-aura-slate mt-1.5 leading-relaxed font-medium">
          {style.guide}
        </p>
      </div>

      {/* Dots representation */}
      <div className="flex gap-2 mt-6 justify-center">
        {['Inhale', 'Hold', 'Exhale'].map((p) => (
          <div
            key={p}
            className={`h-2 rounded-full transition-all duration-300 ${
              phase === p ? 'w-6 bg-teal-400' : 'w-2 bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
