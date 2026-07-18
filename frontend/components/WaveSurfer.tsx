'use client';

import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, ShieldCheck } from 'lucide-react';

export default function WaveSurfer() {
  const [surfTime, setSurfTime] = useState(300); // Default to 5 minutes (300 seconds)
  const [timeLeft, setTimeLeft] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setCompleted(true);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const handleStart = () => {
    setIsRunning(true);
    setCompleted(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(surfTime);
    setCompleted(false);
  };

  const handleTimeSelect = (secs: number) => {
    setIsRunning(false);
    setSurfTime(secs);
    setTimeLeft(secs);
    setCompleted(false);
  };

  // Format time (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate position along the wave curve (percentage)
  const progressPercent = ((surfTime - timeLeft) / surfTime) * 100;
  
  // Sine-wave calculation for path
  // We want to represent a wave peak at 35% progress and then tapering off
  const getWavePosition = () => {
    const x = progressPercent;
    // Simple mock curve calculation:
    // Peak at x = 35, y = 80
    // Starts at x = 0, y = 20
    // Ends at x = 100, y = 10
    if (x <= 35) {
      return 20 + (x / 35) * 60; // Rise to 80
    } else {
      return 80 - ((x - 35) / 65) * 70; // Fall to 10
    }
  };

  return (
    <div className="flex flex-col p-6 glass-panel rounded-3xl max-w-md w-full mx-auto relative overflow-hidden">
      <h3 className="text-xl font-bold font-outfit text-white mb-2 tracking-wide">
        Ride the Craving Wave
      </h3>
      <p className="text-xs text-aura-slate mb-6 leading-relaxed">
        Science shows the average craving lasts only 10–15 minutes before subsiding. Ride the wave instead of fighting it.
      </p>

      {/* SVG Wave Graphic */}
      <div className="relative h-44 bg-white/5 border border-white/5 rounded-2xl p-4 overflow-hidden mb-6 flex flex-col justify-end">
        
        {/* Wave Path */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Craving Wave Line */}
          <path
            d="M 0 110 Q 75 10 150 20 T 300 130 T 450 140"
            fill="none"
            stroke="url(#waveGradient)"
            strokeWidth="4"
          />
          {/* Definitions for Gradients */}
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="35%" stopColor="#f43f5e" />
              <stop offset="70%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          
          {/* Indicator Dot represent the surfer */}
          <circle
            cx={`${progressPercent}%`}
            cy={`${140 - getWavePosition()}`}
            r="8"
            className="fill-teal-400 stroke-white stroke-2 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
          />
        </svg>

        {/* Dynamic labels in graph */}
        <div className="absolute top-2 left-4 text-[10px] text-purple-400 font-bold uppercase tracking-wider">
          Urge Starts
        </div>
        <div className="absolute top-2 right-4 text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
          Peace/Fade
        </div>
        <div className="absolute top-10 left-[35%] text-[10px] text-rose-400 font-bold uppercase tracking-wider -translate-x-1/2">
          Craving Peak (Surf Here!)
        </div>

        {/* Live Timer overlays */}
        <div className="z-10 text-center mx-auto mb-2">
          <div className="text-4xl font-extrabold font-outfit text-white tracking-widest leading-none drop-shadow-md">
            {formatTime(timeLeft)}
          </div>
          <span className="text-[10px] font-bold text-aura-slate tracking-widest uppercase mt-1 inline-block">
            {isRunning ? 'Surfing the craving...' : 'Set your surf commitment'}
          </span>
        </div>
      </div>

      {completed ? (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-2xl flex items-center gap-3 mb-6 animate-pulse">
          <ShieldCheck size={24} />
          <div>
            <p className="font-bold text-sm">Wave Surfed Successfully!</p>
            <p className="text-xs text-emerald-400/80">You successfully delayed. The craving intensity has dropped.</p>
          </div>
        </div>
      ) : null}

      {/* Surf Committment Selection */}
      <div className="flex gap-2 mb-6">
        {[
          { label: '5 Mins', secs: 300 },
          { label: '10 Mins', secs: 600 },
          { label: '15 Mins', secs: 900 },
        ].map((item) => (
          <button
            key={item.secs}
            onClick={() => handleTimeSelect(item.secs)}
            disabled={isRunning}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${
              surfTime === item.secs
                ? 'bg-purple-600/20 border-purple-500 text-white'
                : 'bg-white/5 border-white/5 text-aura-slate hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3">
        {isRunning ? (
          <button
            onClick={handleReset}
            className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 border border-white/5 transition-all text-sm"
          >
            <RotateCcw size={16} /> Reset
          </button>
        ) : (
          <button
            onClick={handleStart}
            className="flex-1 bg-gradient-to-r from-purple-500 to-teal-500 text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all text-sm"
          >
            <Play size={16} fill="white" /> Start Surfing
          </button>
        )}
      </div>
    </div>
  );
}
