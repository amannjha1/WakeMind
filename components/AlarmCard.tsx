import React from 'react';
import { Alarm } from '../types';
import { Trash2, BookOpen, Calculator, Volume2, Edit2 } from 'lucide-react';

interface AlarmCardProps {
  alarm: Alarm;
  soundName?: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (alarm: Alarm) => void;
}

const DAYS_MAP = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const AlarmCard: React.FC<AlarmCardProps> = ({ alarm, soundName, onToggle, onDelete, onEdit }) => {
  return (
    <div className={`
      relative overflow-hidden rounded-2xl border p-5 transition-all duration-300
      ${alarm.isEnabled 
        ? 'bg-night-800 border-primary-glow/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
        : 'bg-night-900 border-white/5 opacity-70'}
    `}>
      <div className="flex justify-between items-start">
        <div onClick={() => onEdit(alarm)} className="cursor-pointer flex-grow">
          <div className="flex items-baseline space-x-2">
            <span className={`text-4xl font-mono font-bold tracking-tighter ${alarm.isEnabled ? 'text-white' : 'text-gray-500'}`}>
              {alarm.time}
            </span>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">
              {parseInt(alarm.time.split(':')[0]) >= 12 ? 'PM' : 'AM'}
            </span>
            {alarm.isOneTime && (
                <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full ml-2">SNOOZED</span>
            )}
          </div>
          
          <div className="mt-2 flex items-center space-x-2 text-primary-glow">
            {alarm.requiresMath ? <Calculator size={14} /> : <BookOpen size={14} />}
            <span className="text-sm font-medium">{alarm.label || 'Alarm'}</span>
          </div>

          <div className="mt-3 flex space-x-1">
            {DAYS_MAP.map((day, idx) => (
              <span 
                key={idx}
                className={`
                  text-[10px] w-5 h-5 flex items-center justify-center rounded-full
                  ${alarm.days.includes(idx) 
                    ? 'bg-primary text-white font-bold' 
                    : 'bg-night-700 text-gray-500'}
                `}
              >
                {day}
              </span>
            ))}
          </div>
          
          <div className="mt-2 flex items-center space-x-1 text-xs text-gray-400">
             <Volume2 size={10} />
             <span className="truncate max-w-[150px]">{soundName || 'Default'}</span>
          </div>

        </div>

        <div className="flex flex-col items-end space-y-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={alarm.isEnabled}
              onChange={() => onToggle(alarm.id)}
            />
            <div className="w-11 h-6 bg-night-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>

          <button 
            onClick={() => onEdit(alarm)}
            className="text-gray-500 hover:text-white transition-colors p-2"
          >
            <Edit2 size={18} />
          </button>

          <button 
            onClick={() => onDelete(alarm.id)}
            className="text-gray-500 hover:text-red-400 transition-colors p-2"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};