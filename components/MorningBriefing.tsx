import React, { useEffect, useState } from 'react';
import { MorningBriefingData } from '../types';
import { generateMorningBriefing } from '../services/geminiService';
import { Sparkles, Loader2, X, BrainCircuit, Quote, CloudSun, Thermometer } from 'lucide-react';

interface MorningBriefingProps {
  alarmLabel: string;
  onClose: () => void;
}

export const MorningBriefing: React.FC<MorningBriefingProps> = ({ alarmLabel, onClose }) => {
  const [data, setData] = useState<MorningBriefingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      let weatherContext = "Location access denied or unavailable";

      try {
        // Attempt to get location
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });

        const { latitude, longitude } = position.coords;
        
        // Fetch weather from Open-Meteo (No API Key required)
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,apparent_temperature`
        );
        
        if (weatherRes.ok) {
          const weatherJson = await weatherRes.json();
          const current = weatherJson.current;
          const units = weatherJson.current_units;
          
          weatherContext = `Temperature: ${current.temperature_2m}${units.temperature_2m}, Feels Like: ${current.apparent_temperature}${units.apparent_temperature}, WMO Weather Code: ${current.weather_code}`;
        }
      } catch (e) {
        console.log("Weather fetch failed or permission denied:", e);
      }

      const result = await generateMorningBriefing(alarmLabel, weatherContext);
      setData(result);
      setLoading(false);
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-500">
      <div className="bg-night-800 w-full max-w-lg rounded-3xl border border-primary/20 shadow-2xl overflow-hidden flex flex-col relative max-h-[90vh] overflow-y-auto">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white z-10"
        >
          <X size={24} />
        </button>

        <div className="bg-gradient-to-br from-primary/20 via-night-900 to-night-900 p-8 text-center border-b border-white/5 shrink-0">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-primary/20 text-primary mb-4">
            <Sparkles size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white">Morning Briefing</h2>
          <p className="text-primary-glow text-sm mt-1">{alarmLabel}</p>
        </div>

        <div className="p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="animate-spin text-primary" size={48} />
              <p className="text-gray-400 text-sm animate-pulse">Analyzing schedule & weather...</p>
            </div>
          ) : data ? (
            <>
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold text-white leading-snug">{data.greeting}</h3>
              </div>

              {/* Weather Card */}
              <div className="bg-night-900/50 rounded-xl p-4 border border-white/5 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="bg-blue-500/10 p-3 rounded-full text-blue-400">
                        <CloudSun size={24} />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white font-mono leading-none">{data.weather.temp}</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wide font-semibold mt-1">{data.weather.condition}</div>
                    </div>
                </div>
                <div className="text-right max-w-[50%]">
                    <p className="text-sm text-gray-300 italic">"{data.weather.tip}"</p>
                </div>
              </div>

              {/* Focus Tip */}
              <div className="bg-night-900 rounded-xl p-5 border border-primary/20">
                <div className="flex items-center space-x-2 text-primary-glow mb-2">
                   <BrainCircuit size={18} />
                   <span className="font-bold text-xs uppercase tracking-wider">Today's Focus</span>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  {data.focusTip}
                </p>
              </div>

              {/* Quote */}
              <div className="relative pl-4 border-l-2 border-gray-600 py-2">
                <Quote size={24} className="absolute -top-3 -left-3 text-gray-700 fill-current opacity-50" />
                <p className="text-gray-400 italic text-sm">"{data.quote}"</p>
              </div>

              <button 
                onClick={onClose}
                className="w-full py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-all mt-2"
              >
                Let's Go!
              </button>
            </>
          ) : (
            <div className="text-center text-red-400">
              Failed to load briefing.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};