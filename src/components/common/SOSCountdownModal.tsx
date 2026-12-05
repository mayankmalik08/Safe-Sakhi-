import React from 'react';
import { useSafety } from '../../context/SafetyContext';
import { ShieldAlert, X, Volume2 } from 'lucide-react';

export const SOSCountdownModal: React.FC = () => {
  const { isCountdownActive, countdownSeconds, abortCountdown, currentLocation } = useSafety();

  if (!isCountdownActive) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-red-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-4 border-red-500 text-center relative overflow-hidden">
        {/* Pulsing background circle */}
        <div className="absolute -top-12 -left-12 w-44 h-44 bg-red-100 rounded-full blur-2xl opacity-60"></div>
        <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-pink-100 rounded-full blur-2xl opacity-60"></div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-500/40 animate-pulse">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <h2 className="text-2xl font-black text-slate-900 mt-4 tracking-tight">
            EMERGENCY SOS INITIATED
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-xs">
            Alerting your trusted emergency contacts and sharing live coordinates in:
          </p>

          {/* Big countdown digit */}
          <div className="my-6">
            <div className="w-24 h-24 rounded-full border-4 border-red-500 flex items-center justify-center text-5xl font-black text-red-600 bg-red-50 shadow-inner">
              {countdownSeconds}
            </div>
            <div className="text-xs font-semibold text-red-500 uppercase tracking-widest mt-2 flex items-center justify-center gap-1">
              <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Siren Armed
            </div>
          </div>

          <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 mb-6 font-mono">
            📍 GPS: {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)} (±{currentLocation.accuracy || 12}m)
          </div>

          <button
            onClick={abortCountdown}
            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-base shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
          >
            <X className="w-5 h-5 text-red-400" />
            CANCEL SOS (I AM SAFE)
          </button>
        </div>
      </div>
    </div>
  );
};
