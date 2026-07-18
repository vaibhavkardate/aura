'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, HeartHandshake, ShieldAlert, Sparkles, PhoneCall } from 'lucide-react';
import BreathCircle from '../../components/BreathCircle';
import WaveSurfer from '../../components/WaveSurfer';

export default function SOSGrounding() {
  const [showResources, setShowResources] = useState(false);

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col justify-between">
      
      {/* Navigation & Header */}
      <header className="flex items-center justify-between pb-6 border-b border-white/5 mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-xl font-bold font-outfit text-white tracking-wide flex items-center gap-2">
              <ShieldAlert size={18} className="text-rose-400 animate-pulse" /> Grounding Space
            </h1>
            <p className="text-[10px] text-rose-300 font-semibold tracking-wider uppercase">Emergency SOS Mode</p>
          </div>
        </div>

        <button
          onClick={() => setShowResources(!showResources)}
          className="text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5"
        >
          <PhoneCall size={12} /> Helpline Resources
        </button>
      </header>

      {/* Main Grounding Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center flex-1 my-auto">
        
        {/* Column 1: Breathing Exercise Circle */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-center max-w-sm mb-6">
            <span className="text-xs bg-teal-500/10 border border-teal-500/20 text-teal-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
              Friction Insertion
            </span>
            <h2 className="text-2xl font-bold font-outfit text-white mb-2">Paced Parasympathetic Activation</h2>
            <p className="text-xs text-aura-slate leading-relaxed">
              Slowing your breath tells your nervous system that you are safe. Match your breathing to the expanding circle below.
            </p>
          </div>
          
          <BreathCircle />
        </div>

        {/* Column 2: Urge Surfing Wave Timer */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-center max-w-sm mb-6">
            <span className="text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
              Urge Surfing
            </span>
            <h2 className="text-2xl font-bold font-outfit text-white mb-2">Ride the Wave</h2>
            <p className="text-xs text-aura-slate leading-relaxed">
              Do not struggle to destroy the craving. Commit to delaying action for just 5 minutes and watch the urge naturally peak and fade.
            </p>
          </div>
          
          <WaveSurfer />
        </div>

      </div>

      {/* Helpline override (CBT requirements safety check) */}
      {showResources && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-panel p-8 rounded-3xl max-w-md w-full border-rose-500/30">
            <div className="flex items-center gap-3 text-rose-400 mb-4">
              <HeartHandshake size={28} />
              <h3 className="text-xl font-bold font-outfit text-white">Safety Override & Helplines</h3>
            </div>
            
            <p className="text-xs text-aura-slate leading-relaxed mb-6">
              If you are struggling with severe addiction, clinical withdrawal, dangerous substances, or having thoughts of self-harm, please reach out to professional healthcare support:
            </p>

            <div className="space-y-4">
              <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-white">Crisis Text Line</h4>
                  <p className="text-[10px] text-aura-slate">Free, 24/7 support in US & Canada</p>
                </div>
                <span className="text-sm font-bold text-teal-400">Text HOME to 741741</span>
              </div>

              <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-white">SAMHSA Helpline</h4>
                  <p className="text-[10px] text-aura-slate">Substance Abuse National Hotline</p>
                </div>
                <span className="text-sm font-bold text-teal-400">1-800-662-4357</span>
              </div>

              <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-white">National Emergency</h4>
                  <p className="text-[10px] text-aura-slate">Immediate danger support</p>
                </div>
                <span className="text-sm font-bold text-rose-400">Call 911 / 988</span>
              </div>
            </div>

            <button
              onClick={() => setShowResources(false)}
              className="mt-6 w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl text-sm transition-all"
            >
              Return to Grounding
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-aura-slate border-t border-white/5 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Sparkles size={12} className="text-purple-400" />
          <p>Stay strong. You have surfed this wave before and can do it again.</p>
        </div>
        <Link href="/" className="hover:text-purple-400 font-semibold transition-all">
          Return to Dashboard
        </Link>
      </footer>

    </div>
  );
}
