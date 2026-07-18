'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, Send, Sparkles, AlertCircle, Heart,
  Activity, ShieldAlert, BookOpen, Brain, RefreshCw 
} from 'lucide-react';
import { apiConfig } from '../../lib/apiConfig';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  mode: 'casual' | 'sos';
  time: string;
}

export default function ChatCoach() {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: "Hello, I am Aura, your behavioral change companion. It makes complete sense that you are checking in today to invest in your wellness. What thoughts are navigating your mind right now?",
      mode: 'casual',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [currentMode, setCurrentMode] = useState<'CASUAL' | 'SOS'>('CASUAL');
  const [sessionToken, setSessionToken] = useState('sess_demo');
  const [loading, setLoading] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [email, setEmail] = useState('demo@aura.io');
  
  // Custom suggestion chips
  const suggestions = [
    "I am feeling an urge to look at my phone",
    "I just relapsed and feel bad",
    "I feel bored and restless",
    "Reflect on my triggers"
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Connect / Fetch session on startup
  const initChat = async () => {
    try {
      const authRes = await fetch(apiConfig.endpoints.auth, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!authRes.ok) return;

      const token = `sess_${email.split('@')[0]}`;
      setSessionToken(token);

      const res = await fetch(apiConfig.endpoints.chat, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (res.ok) {
        const data = await res.json();
        setApiConnected(true);
        if (data.messages && data.messages.length > 0) {
          const formattedMsgs = data.messages.map((m: any) => ({
            sender: m.sender,
            text: m.message_text,
            mode: m.mode,
            time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setMessages(formattedMsgs);
          const lastMsg = formattedMsgs[formattedMsgs.length - 1];
          if (lastMsg) {
            setCurrentMode(lastMsg.mode.toUpperCase() as 'CASUAL' | 'SOS');
          }
        }
      }
    } catch (e) {
      console.warn("Backend not running. Running chat in high-fidelity sandbox mode.", e);
      setApiConnected(false);
    }
  };

  useEffect(() => {
    initChat();
  }, [email]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // 1. Add User message
    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      mode: currentMode.toLowerCase() as 'casual' | 'sos',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    // Check triggers in client for instant client-side SOS shift
    const sosRegex = /(about to give in|craving|relapsed|can't stop|cant stop|need it now|trigger|vaping)/i;
    const isClientSOS = sosRegex.test(textToSend);
    if (isClientSOS) {
      setCurrentMode('SOS');
    }

    if (apiConnected) {
      try {
        const res = await fetch(`${apiConfig.endpoints.chatMessage}?session_token=${sessionToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message_text: textToSend })
        });
        
        if (res.ok) {
          const data = await res.json(); // schemas.UISchemaPayload
          
          setCurrentMode(data.mode);
          
          const aiMsg: Message = {
            sender: 'ai',
            text: data.response_text + (data.safety_disclaimer ? `\n\n⚠️ *Disclaimer:* ${data.safety_disclaimer}` : ''),
            mode: data.mode.toLowerCase() as 'casual' | 'sos',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages((prev) => [...prev, aiMsg]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      // High-Fidelity Mock response engine matching sub-module prompt constraints
      setTimeout(() => {
        let text = "";
        let finalMode: 'CASUAL' | 'SOS' = isClientSOS ? 'SOS' : 'CASUAL';

        // CBT Rules: max 3 sentences, 1 open-ended thoughts-feelings question, no human sensations
        if (finalMode === 'CASUAL') {
          text = "It makes complete sense that you are experiencing this triggers right now. Tracking these feelings is a powerful step in breaking behavioral chains. What thoughts are passing through your consciousness in this exact moment?";
        } else {
          // SOS Rules: calming, normalized slips, urge surfing wave metaphor, breathing directions
          text = "Let's pause, take a deep breath, and ride this craving out together. Remember, an urge is a wave that peaks and subsides within 10-15 minutes; you do not need to fight it, just float on it. Focus on slow breathing right here—can we commit to just 5 minutes of stillness?";
        }

        const aiMsg: Message = {
          sender: 'ai',
          text,
          mode: finalMode.toLowerCase() as 'casual' | 'sos',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, aiMsg]);
        setCurrentMode(finalMode);
        setLoading(false);
      }, 1000);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col h-[90vh]">
      
      {/* Navbar Panel */}
      <header className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-xl font-bold font-outfit text-white tracking-wide flex items-center gap-2">
              <Brain size={18} className="text-purple-400" /> Aura Coach
            </h1>
            <p className="text-[10px] text-aura-slate">CBT & Motivational Interviewing Module</p>
          </div>
        </div>

        {/* Dynamic Mode badge */}
        <div className="flex items-center gap-2">
          {currentMode === 'SOS' ? (
            <span className="text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-1 rounded-full font-bold uppercase tracking-wider animate-pulse flex items-center gap-1.5">
              <ShieldAlert size={12} /> Active SOS Mode
            </span>
          ) : (
            <span className="text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300 px-3 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Activity size={12} /> Casual Mode
            </span>
          )}
        </div>
      </header>

      {/* Chat Session Scroll viewport */}
      <div className="flex-1 bg-white/5 border border-white/5 rounded-2xl p-4 overflow-y-auto mb-4 space-y-4">
        
        {messages.map((msg, idx) => (
          <div 
            key={idx}
            className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
          >
            {/* Sender Label */}
            <span className="text-[10px] text-aura-slate mb-1 font-semibold uppercase tracking-wider">
              {msg.sender === 'user' ? 'You' : 'Aura AI'}
            </span>

            {/* Bubble */}
            <div 
              className={`p-4 rounded-2xl text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-purple-600 text-white rounded-tr-none'
                  : msg.mode === 'sos'
                  ? 'bg-rose-500/10 border border-rose-500/20 text-rose-100 rounded-tl-none'
                  : 'bg-white/10 text-white rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
            
            {/* Time */}
            <span className="text-[9px] text-aura-slate mt-1">{msg.time}</span>
          </div>
        ))}

        {loading && (
          <div className="mr-auto max-w-[80%] flex flex-col items-start">
            <span className="text-[10px] text-aura-slate mb-1 font-semibold uppercase tracking-wider">Aura AI</span>
            <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none text-aura-slate text-xs flex items-center gap-2">
              <RefreshCw className="animate-spin" size={14} /> Reframing cognitive model...
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* SOS Quick Launch Widget */}
      {currentMode === 'SOS' && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3 mb-4 animate-bounce">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={20} className="text-rose-400" />
            <p className="text-xs text-rose-300 font-medium">Urge detected. Launch Urge Surfing guide for interactive breathing?</p>
          </div>
          <Link
            href="/sos"
            className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all whitespace-nowrap shadow-[0_0_15px_rgba(244,63,94,0.3)]"
          >
            Launch Grounding Console
          </Link>
        </div>
      )}

      {/* Suggestion Chips */}
      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none">
        {suggestions.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            disabled={loading}
            className="bg-white/5 hover:bg-white/10 text-aura-slate hover:text-white px-3 py-1.5 rounded-xl border border-white/5 text-xs font-medium transition-all whitespace-nowrap"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Form console */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={currentMode === 'SOS' ? "Breathe... express how the craving feels here" : "Message Aura..."}
          disabled={loading}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-purple-500 placeholder-white/20 transition-all"
        />
        <button
          type="submit"
          disabled={loading || !inputText.trim()}
          className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:shadow-[0_0_15px_rgba(139,92,246,0.35)] text-white px-5 rounded-xl transition-all flex items-center justify-center disabled:opacity-40 disabled:hover:shadow-none"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
