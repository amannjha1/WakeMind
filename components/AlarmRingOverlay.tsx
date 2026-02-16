import React, { useState, useEffect, useRef } from 'react';
import { Alarm } from '../types';
import { BellRing, CheckCircle2 } from 'lucide-react';

interface AlarmRingOverlayProps {
  alarm: Alarm;
  onStop: () => void;
  onSnooze: () => void;
}

export const AlarmRingOverlay: React.FC<AlarmRingOverlayProps> = ({ alarm, onStop, onSnooze }) => {
  const [mathProblem, setMathProblem] = useState<{ q: string; a: number } | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [error, setError] = useState(false);
  
  // Generate math problem if needed
  useEffect(() => {
    if (alarm.requiresMath) {
      const num1 = Math.floor(Math.random() * 20) + 10;
      const num2 = Math.floor(Math.random() * 10) + 2;
      const operators = ['+', '*', '-'];
      const op = operators[Math.floor(Math.random() * operators.length)];
      
      let ans = 0;
      if (op === '+') ans = num1 + num2;
      if (op === '-') ans = num1 - num2;
      if (op === '*') ans = num1 * num2;
      
      setMathProblem({ q: `${num1} ${op} ${num2}`, a: ans });
    }
  }, [alarm]);

  const handleSubmitMath = (e: React.FormEvent) => {
    e.preventDefault();
    if (mathProblem && parseInt(userAnswer) === mathProblem.a) {
      onStop();
    } else {
      setError(true);
      setUserAnswer('');
      setTimeout(() => setError(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-night-900 flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
      
      {/* Background Pulse Effect */}
      <div className="absolute inset-0 bg-primary/10 animate-pulse-fast pointer-events-none"></div>

      <div className="relative z-10 flex flex-col items-center max-w-md w-full">
        <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mb-8 animate-wiggle">
          <BellRing size={48} className="text-primary-glow" />
        </div>

        <h1 className="text-6xl font-mono font-bold text-white mb-2 tracking-tight">
          {alarm.time}
        </h1>
        <p className="text-2xl font-light text-primary-glow mb-8">
          {alarm.label}
        </p>

        {alarm.requiresMath && mathProblem ? (
          <div className="w-full bg-night-800 p-6 rounded-2xl border border-white/10 shadow-2xl">
            <h3 className="text-lg text-gray-300 mb-4 font-medium">Solve to Stop</h3>
            <div className="text-3xl font-mono text-white mb-6">
              {mathProblem.q} = ?
            </div>
            <form onSubmit={handleSubmitMath} className="flex gap-2">
              <input 
                type="number" 
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="#"
                autoFocus
                className={`flex-1 bg-night-900 border-2 rounded-xl px-4 py-3 text-xl font-mono text-center focus:outline-none transition-colors
                  ${error ? 'border-red-500 text-red-500 placeholder-red-500/50' : 'border-primary text-white focus:border-primary-glow'}`}
              />
              <button 
                type="submit"
                className="bg-primary hover:bg-primary-hover text-white px-6 rounded-xl font-bold"
              >
                <CheckCircle2 />
              </button>
            </form>
          </div>
        ) : (
          <button 
            onClick={onStop}
            className="w-full py-4 bg-gradient-to-r from-red-500 to-pink-600 rounded-full text-xl font-bold text-white shadow-lg hover:shadow-red-500/40 transform hover:scale-105 transition-all"
          >
            I'm Awake
          </button>
        )}
        
        <button 
          onClick={onSnooze}
          className="mt-6 text-gray-500 hover:text-white transition-colors text-sm uppercase tracking-widest font-semibold"
        >
          Snooze 5m
        </button>
     
      </div>
    </div>
  );
};