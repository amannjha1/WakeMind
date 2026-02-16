import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Alarm, Sound, DEFAULT_SOUNDS } from './types';
import { AlarmCard } from './components/AlarmCard';
import { AlarmRingOverlay } from './components/AlarmRingOverlay';
import { MorningBriefing } from './components/MorningBriefing';
import { Plus, Music, Settings2, Clock as ClockIcon, Upload, Play, Square, ChevronUp, ChevronDown, CalendarDays } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [sounds, setSounds] = useState<Sound[]>(DEFAULT_SOUNDS);
  const [activeAlarm, setActiveAlarm] = useState<Alarm | null>(null);
  const [showBriefing, setShowBriefing] = useState<string | null>(null); // holds label
  const [view, setView] = useState<'list' | 'add' | 'sounds'>('list');

  // New Alarm Form State
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [newAlarmTime, setNewAlarmTime] = useState('08:00');
  const [newAlarmLabel, setNewAlarmLabel] = useState('Morning Class');
  const [newAlarmDays, setNewAlarmDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri default
  const [newAlarmSound, setNewAlarmSound] = useState(DEFAULT_SOUNDS[0].id);
  const [newAlarmMath, setNewAlarmMath] = useState(true);

  // Audio Refs
  const audioRef = useRef<HTMLAudioElement | null>(null); // For main alarm
  const testAudioRef = useRef<HTMLAudioElement | null>(null); // For sound preview
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);

  // --- Clock Logic ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      checkAlarms(now);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alarms]); // Re-bind when alarms change

  // Stop test audio when switching views
  useEffect(() => {
    if (view !== 'sounds' && testAudioRef.current) {
        testAudioRef.current.pause();
        testAudioRef.current = null;
        setPlayingSoundId(null);
    }
  }, [view]);

  const checkAlarms = (now: Date) => {
    // Prevent multiple triggers if already ringing
    if (activeAlarm) return;

    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentSeconds = now.getSeconds();
    const currentDay = now.getDay();

    const timeString = `${currentHours.toString().padStart(2, '0')}:${currentMinutes.toString().padStart(2, '0')}`;

    const matchingAlarm = alarms.find(a => 
      a.isEnabled && 
      a.time === timeString && 
      a.days.includes(currentDay) &&
      currentSeconds === 0 // Trigger exactly at :00 seconds
    );

    if (matchingAlarm) {
      triggerAlarm(matchingAlarm);
    }
  };

  const triggerAlarm = (alarm: Alarm) => {
    // Stop any preview sound if playing
    if (testAudioRef.current) {
        testAudioRef.current.pause();
        setPlayingSoundId(null);
    }

    setActiveAlarm(alarm);
    const sound = sounds.find(s => s.id === alarm.soundId) || DEFAULT_SOUNDS[0];
    
    if (audioRef.current) {
      audioRef.current.src = sound.url;
      audioRef.current.loop = true;
      audioRef.current.play().catch(e => console.error("Audio play failed (interaction needed?):", e));
    } else {
        const audio = new Audio(sound.url);
        audio.loop = true;
        audioRef.current = audio;
        audio.play().catch(e => console.error("Audio play failed:", e));
    }

    // If it was a one-time snooze alarm, remove it from list immediately (so it doesn't stay in list)
    // We keep it in activeAlarm state to show the UI
    if (alarm.isOneTime) {
      setAlarms(prev => prev.filter(a => a.id !== alarm.id));
    }
  };

  const stopAlarm = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    // Show Briefing
    if (activeAlarm) {
        setShowBriefing(activeAlarm.label);
    }
    setActiveAlarm(null);
  };

  const snoozeAlarm = () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // Create a new alarm for 5 minutes from now
      if (activeAlarm) {
          const now = new Date();
          const snoozeDuration = 5 * 60 * 1000; // 5 minutes
          const snoozeDate = new Date(now.getTime() + snoozeDuration);
          
          const snoozeHours = snoozeDate.getHours().toString().padStart(2, '0');
          const snoozeMinutes = snoozeDate.getMinutes().toString().padStart(2, '0');
          const snoozeDay = snoozeDate.getDay();

          const snoozeAlarmObj: Alarm = {
              id: `snooze-${Date.now()}`,
              time: `${snoozeHours}:${snoozeMinutes}`,
              label: `${activeAlarm.label} (Snooze)`,
              days: [snoozeDay],
              isEnabled: true,
              soundId: activeAlarm.soundId,
              requiresMath: activeAlarm.requiresMath,
              isOneTime: true
          };

          setAlarms(prev => [...prev, snoozeAlarmObj]);
      }

      setActiveAlarm(null);
  };

  // --- Sound Preview Logic ---
  const togglePreviewSound = (sound: Sound) => {
    if (playingSoundId === sound.id) {
        // Stop current
        if (testAudioRef.current) {
            testAudioRef.current.pause();
            testAudioRef.current.currentTime = 0;
        }
        setPlayingSoundId(null);
        testAudioRef.current = null;
    } else {
        // Stop previous if any
        if (testAudioRef.current) {
            testAudioRef.current.pause();
        }
        
        // Play new
        const audio = new Audio(sound.url);
        audio.onended = () => {
            setPlayingSoundId(null);
            testAudioRef.current = null;
        };
        audio.play().catch(e => console.error("Error playing preview:", e));
        
        testAudioRef.current = audio;
        setPlayingSoundId(sound.id);
    }
  };

  // --- Alarm Management ---
  const toggleAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isEnabled: !a.isEnabled } : a));
  };

  const deleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const handleEditAlarm = (alarm: Alarm) => {
      setEditingAlarmId(alarm.id);
      setNewAlarmTime(alarm.time);
      setNewAlarmLabel(alarm.label);
      setNewAlarmDays([...alarm.days]); // Spread to ensure fresh array
      setNewAlarmSound(alarm.soundId);
      setNewAlarmMath(alarm.requiresMath);
      setView('add');
  };

  const handleSaveAlarm = () => {
    if (editingAlarmId) {
        // Update existing
        setAlarms(prev => prev.map(a => a.id === editingAlarmId ? {
            ...a,
            time: newAlarmTime,
            label: newAlarmLabel,
            days: [...newAlarmDays].sort(), // Sort for consistency
            soundId: newAlarmSound,
            requiresMath: newAlarmMath
        } : a));
        setEditingAlarmId(null);
    } else {
        // Add new
        const newAlarm: Alarm = {
            id: Date.now().toString(),
            time: newAlarmTime,
            label: newAlarmLabel,
            days: [...newAlarmDays].sort(), // Sort for consistency
            isEnabled: true,
            soundId: newAlarmSound,
            requiresMath: newAlarmMath
        };
        setAlarms([...alarms, newAlarm]);
    }
    setView('list');
  };

  const handleCancelEdit = () => {
      setEditingAlarmId(null);
      setView('list');
  };

  // --- Sound Management ---
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newSound: Sound = {
        id: `custom-${Date.now()}`,
        name: file.name.substring(0, 20),
        url: url,
        isCustom: true
      };
      setSounds([...sounds, newSound]);
    }
  };

  // --- Render Helpers ---
  const toggleDay = (dayIndex: number) => {
    if (newAlarmDays.includes(dayIndex)) {
      setNewAlarmDays(newAlarmDays.filter(d => d !== dayIndex));
    } else {
      setNewAlarmDays([...newAlarmDays, dayIndex].sort());
    }
  };

  // --- Time Picker Helpers ---
  const getDisplayTime = (timeString: string) => {
    const [h, m] = timeString.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return {
        hour: hour12.toString().padStart(2, '0'),
        minute: m.toString().padStart(2, '0'),
        period
    };
  };

  const adjustHour = (amount: number) => {
    const [h, m] = newAlarmTime.split(':').map(Number);
    let h12 = h % 12 || 12;
    h12 += amount;
    
    if (h12 > 12) h12 = 1;
    if (h12 < 1) h12 = 12;
    
    // Preserve AM/PM
    let newH = h12;
    if (h >= 12) { // PM
        if (h12 !== 12) newH = h12 + 12;
        else newH = 12; // 12 PM
    } else { // AM
        if (h12 === 12) newH = 0; // 12 AM
    }
    
    setNewAlarmTime(`${newH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  };

  const adjustMinute = (amount: number) => {
    const [hStr, mStr] = newAlarmTime.split(':');
    let m = parseInt(mStr);
    m = (m + amount + 60) % 60;
    setNewAlarmTime(`${hStr}:${m.toString().padStart(2, '0')}`);
  };

  const togglePeriod = () => {
     const [h, m] = newAlarmTime.split(':').map(Number);
     const newH = (h + 12) % 24;
     setNewAlarmTime(`${newH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  };

  const setTimeDays = (type: 'weekdays' | 'weekends' | 'everyday') => {
      if (type === 'weekdays') setNewAlarmDays([1, 2, 3, 4, 5]);
      if (type === 'weekends') setNewAlarmDays([0, 6]);
      if (type === 'everyday') setNewAlarmDays([0, 1, 2, 3, 4, 5, 6]);
  };

  // Get display values
  const { hour: displayHour, minute: displayMinute, period: displayPeriod } = getDisplayTime(newAlarmTime);

  return (
    <div className="min-h-screen bg-night-900 text-white font-sans selection:bg-primary selection:text-white pb-20">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 bg-night-900/90 backdrop-blur-md z-30 border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <ClockIcon className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">WakeMind AI</h1>
        </div>
        <div className="text-right">
             <p className="font-mono text-2xl font-bold leading-none text-primary-glow">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
             </p>
             <p className="text-[10px] text-gray-500 uppercase tracking-widest font-medium">
                {currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
             </p>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="pt-24 px-4 max-w-2xl mx-auto space-y-6">
        
        {view === 'list' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {alarms.length === 0 ? (
                <div className="text-center py-20 opacity-50">
                    <div className="bg-night-800 w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-4">
                        <ClockIcon size={40} className="text-gray-600" />
                    </div>
                    <p className="text-lg">No alarms set</p>
                    <p className="text-sm">Add one to wake up smart</p>
                </div>
            ) : (
                alarms.map(alarm => (
                    <AlarmCard 
                        key={alarm.id} 
                        alarm={alarm} 
                        soundName={sounds.find(s => s.id === alarm.soundId)?.name}
                        onToggle={toggleAlarm}
                        onDelete={deleteAlarm}
                        onEdit={handleEditAlarm}
                    />
                ))
            )}
          </div>
        )}

        {view === 'add' && (
          <div className="bg-night-800 rounded-3xl p-6 border border-white/5 shadow-xl animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl font-bold mb-6">{editingAlarmId ? 'Edit Alarm' : 'New Alarm'}</h2>
            
            {/* Custom Time Picker */}
            <div className="flex justify-center items-center mb-10 gap-2">
                {/* Hours */}
                <div className="flex flex-col items-center">
                    <button onClick={() => adjustHour(1)} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronUp size={32} />
                    </button>
                    <div className="text-6xl font-mono font-bold w-24 text-center bg-night-900 rounded-xl py-2 border border-white/5 shadow-inner">
                        {displayHour}
                    </div>
                    <button onClick={() => adjustHour(-1)} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronDown size={32} />
                    </button>
                </div>

                <div className="text-6xl font-mono font-bold pb-2 text-gray-500">:</div>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                    <button onClick={() => adjustMinute(1)} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronUp size={32} />
                    </button>
                    <div className="text-6xl font-mono font-bold w-24 text-center bg-night-900 rounded-xl py-2 border border-white/5 shadow-inner">
                        {displayMinute}
                    </div>
                    <button onClick={() => adjustMinute(-1)} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronDown size={32} />
                    </button>
                </div>

                {/* AM/PM */}
                <div className="flex flex-col items-center ml-4">
                    <button onClick={togglePeriod} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronUp size={32} />
                    </button>
                    <div className="text-3xl font-mono font-bold w-20 text-center bg-night-900 rounded-xl py-4 border border-white/5 shadow-inner text-primary-glow cursor-pointer" onClick={togglePeriod}>
                        {displayPeriod}
                    </div>
                    <button onClick={togglePeriod} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <ChevronDown size={32} />
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {/* Label */}
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Label</label>
                    <input 
                        type="text" 
                        value={newAlarmLabel} 
                        onChange={(e) => setNewAlarmLabel(e.target.value)}
                        className="w-full bg-night-900 border border-white/10 rounded-xl p-3 text-white focus:border-primary focus:outline-none transition-colors"
                        placeholder="e.g. Calculus Class"
                    />
                </div>

                {/* Days */}
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Repeat</label>
                    <div className="bg-night-900 rounded-xl p-2 border border-white/5">
                        <div className="flex justify-between mb-3 px-1">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => toggleDay(idx)}
                                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                                        newAlarmDays.includes(idx) 
                                        ? 'bg-primary text-white shadow-lg shadow-primary/30' 
                                        : 'text-gray-500 hover:bg-night-700 hover:text-gray-300'
                                    }`}
                                >
                                    {day}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-center gap-2 border-t border-white/5 pt-2">
                             <button onClick={() => setTimeDays('weekdays')} className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md text-gray-400 hover:bg-night-700 hover:text-white transition-colors">Weekdays</button>
                             <button onClick={() => setTimeDays('weekends')} className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md text-gray-400 hover:bg-night-700 hover:text-white transition-colors">Weekends</button>
                             <button onClick={() => setTimeDays('everyday')} className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md text-gray-400 hover:bg-night-700 hover:text-white transition-colors">Everyday</button>
                        </div>
                    </div>
                </div>

                {/* Sound */}
                <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Sound</label>
                     <select 
                        value={newAlarmSound}
                        onChange={(e) => setNewAlarmSound(e.target.value)}
                        className="w-full bg-night-900 border border-white/10 rounded-xl p-3 text-white focus:border-primary focus:outline-none appearance-none"
                     >
                        {sounds.map(s => (
                            <option key={s.id} value={s.id}>{s.isCustom ? '🎵 ' : ''}{s.name}</option>
                        ))}
                     </select>
                </div>

                {/* Options */}
                <div className="flex items-center justify-between p-4 bg-night-900 rounded-xl border border-white/5">
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${newAlarmMath ? 'bg-primary/20 text-primary' : 'bg-gray-800 text-gray-500'}`}>
                             <Settings2 size={20} />
                        </div>
                        <div>
                            <p className="font-medium text-sm">Class Mode</p>
                            <p className="text-xs text-gray-400">Require math to stop</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={newAlarmMath}
                        onChange={() => setNewAlarmMath(!newAlarmMath)}
                        />
                        <div className="w-11 h-6 bg-night-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                </div>

                {/* Actions */}
                <div className="flex space-x-4 pt-4">
                    <button 
                        onClick={handleCancelEdit}
                        className="flex-1 py-3 text-gray-400 font-semibold hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSaveAlarm}
                        className="flex-1 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-bold shadow-lg shadow-primary/25 transition-all"
                    >
                        {editingAlarmId ? 'Update Alarm' : 'Save Alarm'}
                    </button>
                </div>
            </div>
          </div>
        )}

        {view === 'sounds' && (
             <div className="bg-night-800 rounded-3xl p-6 border border-white/5 shadow-xl animate-in fade-in zoom-in duration-300">
                 <h2 className="text-2xl font-bold mb-6">Sound Library</h2>
                 
                 <div className="space-y-2 mb-8">
                    {sounds.map(sound => (
                        <div key={sound.id} className="flex items-center justify-between p-3 bg-night-900 rounded-xl border border-white/5">
                            <div className="flex items-center space-x-3">
                                <Music size={18} className={sound.isCustom ? 'text-green-400' : 'text-primary'} />
                                <span className="text-sm font-medium">{sound.name}</span>
                            </div>
                            <button 
                                onClick={() => togglePreviewSound(sound)}
                                className={`flex items-center space-x-1 text-xs px-3 py-1 rounded-full transition-colors ${
                                    playingSoundId === sound.id 
                                    ? 'bg-primary text-white' 
                                    : 'bg-night-700 hover:bg-night-600'
                                }`}
                            >
                                {playingSoundId === sound.id ? (
                                    <>
                                        <Square size={12} className="fill-current" />
                                        <span>Stop</span>
                                    </>
                                ) : (
                                    <>
                                        <Play size={12} className="fill-current" />
                                        <span>Test</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                 </div>

                 <div className="border-t border-white/10 pt-6">
                     <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-2xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all group">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-3 text-gray-400 group-hover:text-primary transition-colors" />
                            <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> custom song</p>
                            <p className="text-xs text-gray-500">MP3, WAV, OGG (Max 10MB)</p>
                        </div>
                        <input type="file" className="hidden" accept="audio/*" onChange={handleFileUpload} />
                    </label>
                 </div>
                 
                 <button 
                    onClick={() => setView('list')}
                    className="w-full mt-6 py-3 bg-night-700 hover:bg-night-600 rounded-xl text-white font-semibold transition-all"
                >
                    Back to Alarms
                </button>
             </div>
        )}
      </main>

      {/* FLOATING ACTION BUTTON */}
      {view === 'list' && (
        <div className="fixed bottom-6 right-6 z-20 flex flex-col space-y-4 items-end">
            <button
                onClick={() => setView('sounds')}
                className="w-12 h-12 bg-night-800 border border-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-night-700 shadow-lg transition-all"
            >
                <Music size={20} />
            </button>
            <button
                onClick={() => {
                    setEditingAlarmId(null);
                    setNewAlarmTime('08:00');
                    setNewAlarmLabel('Morning Class');
                    setNewAlarmDays([1,2,3,4,5]);
                    setNewAlarmSound(DEFAULT_SOUNDS[0].id);
                    setNewAlarmMath(true);
                    setView('add');
                }}
                className="w-14 h-14 bg-primary hover:bg-primary-hover rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/30 transition-all transform hover:scale-105"
            >
                <Plus size={28} />
            </button>
        </div>
      )}

      {/* OVERLAYS */}
      {activeAlarm && (
        <AlarmRingOverlay 
            alarm={activeAlarm} 
            onStop={stopAlarm} 
            onSnooze={snoozeAlarm} 
        />
      )}

      {showBriefing && (
          <MorningBriefing 
            alarmLabel={showBriefing} 
            onClose={() => setShowBriefing(null)} 
          />
      )}

    </div>
  );
};

export default App;