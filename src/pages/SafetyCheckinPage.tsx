import React, { useState } from 'react';
import { useSafety } from '../context/SafetyContext';
import {
  Timer,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Sparkles,
  Shield,
  Navigation,
} from 'lucide-react';

interface SafetyCheckinPageProps {
  onNavigate: (page: string) => void;
}

export const SafetyCheckinPage: React.FC<SafetyCheckinPageProps> = () => {
  const {
    activeCheckin,
    checkinRemainingSeconds,
    startSafetyCheckin,
    markCheckinSafe,
    cancelSafetyCheckin,
    showToast,
  } = useSafety();

  const [destination, setDestination] = useState('Home / Residential Complex');
  const [minutes, setMinutes] = useState(25);
  const [note, setNote] = useState('Uber Cab - White Maruti Swift Dzire (DL 1Z 4590)');

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      showToast('Please specify your transit destination.');
      return;
    }
    await startSafetyCheckin(destination, minutes, note);
  };

  const minutesRemaining = Math.floor(checkinRemainingSeconds / 60);
  const secondsRemaining = checkinRemainingSeconds % 60;
  const totalSeconds = activeCheckin ? activeCheckin.durationMinutes * 60 : minutes * 60;
  const progressPercent = activeCheckin
    ? Math.max(0, Math.min(100, Math.round(((totalSeconds - checkinRemainingSeconds) / totalSeconds) * 100)))
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Page Title */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Timer className="w-4 h-4 text-amber-700" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Safety Check-in Timer</h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Guarded transit timer that prompts an emergency confirmation check if you do not arrive safely.
        </p>
      </div>

      {activeCheckin ? (
        /* Active Timer View */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-purple-200 shadow-xl space-y-6 text-center animate-in fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
            <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping"></span>
            <span>Journey In Progress • Guardian Tracking Active</span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              En Route to {activeCheckin.destination}
            </h2>
            {activeCheckin.note && (
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto italic font-medium">
                "{activeCheckin.note}"
              </p>
            )}
          </div>

          {/* Large Countdown Clock */}
          <div className="my-6">
            <div className="w-44 h-44 rounded-full border-8 border-purple-100 bg-purple-50/50 flex flex-col items-center justify-center mx-auto shadow-inner relative">
              <span className="text-4xl sm:text-5xl font-black text-purple-900 font-mono">
                {String(minutesRemaining).padStart(2, '0')}:{String(secondsRemaining).padStart(2, '0')}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 mt-1">
                Time Remaining
              </span>
            </div>

            {/* Progress bar */}
            <div className="max-w-xs mx-auto mt-4 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 h-full transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{progressPercent}% of journey elapsed</div>
          </div>

          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 max-w-md mx-auto flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              If you don't check in by{' '}
              <strong>{new Date(activeCheckin.expectedArrivalTime).toLocaleTimeString()}</strong>, SafeSakhi will
              prompt an "Are You Safe?" alert.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto pt-4">
            <button
              onClick={markCheckinSafe}
              className="py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>I Have Arrived Safely</span>
            </button>

            <button
              onClick={cancelSafetyCheckin}
              className="py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm border border-slate-200 flex items-center justify-center gap-2 transition-colors"
            >
              <XCircle className="w-4 h-4 text-slate-400" />
              <span>Cancel Trip</span>
            </button>
          </div>
        </div>
      ) : (
        /* Setup New Timer Form */
        <form
          onSubmit={handleStart}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-md space-y-5"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Destination Address / Landmark</label>
            <div className="relative">
              <Navigation className="w-4 h-4 text-purple-600 absolute left-3.5 top-3" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Cyber City Office, Tower B"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Estimated Travel Duration</label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[15, 25, 40, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setMinutes(mins)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    minutes === mins
                      ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50'
                  }`}
                >
                  {mins} mins
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">Custom Minutes:</span>
              <input
                type="number"
                min={5}
                max={300}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-20 px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-center"
              />
              <span className="text-xs text-slate-400">
                (Expected Arrival: ~{new Date(Date.now() + minutes * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Vehicle / Transit Note (Auto-shared if alert escalates)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Auto registration DL 1RF 9921, Yellow line metro..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white rounded-xl font-bold text-sm shadow-md shadow-purple-600/25 flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Guarded Check-in Journey ({minutes} mins)</span>
          </button>
        </form>
      )}
    </div>
  );
};
