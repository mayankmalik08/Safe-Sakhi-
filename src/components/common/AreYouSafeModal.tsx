import React, { useState, useEffect } from 'react';
import { useSafety } from '../../context/SafetyContext';
import { AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';

export const AreYouSafeModal: React.FC = () => {
  const { areYouSafePromptOpen, respondToAreYouSafe, latestTranscript, distressConfidence } = useSafety();
  const [secondsRemaining, setSecondsRemaining] = useState(15);

  useEffect(() => {
    if (!areYouSafePromptOpen) {
      setSecondsRemaining(15);
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // If no answer in 15 seconds, escalate to emergency!
          respondToAreYouSafe(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [areYouSafePromptOpen, respondToAreYouSafe]);

  if (!areYouSafePromptOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-2 border-purple-200 text-center relative overflow-hidden">
        <div className="w-16 h-16 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
          <AlertCircle className="w-8 h-8 text-purple-700" />
        </div>

        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Are You Safe?</h3>
        <p className="text-sm text-slate-600 mt-2">
          Potential distress signal or check-in lapse detected. Please confirm your status.
        </p>

        {latestTranscript && (
          <div className="mt-3 bg-purple-50 text-purple-900 border border-purple-200 rounded-xl p-2.5 text-xs text-left">
            <span className="font-semibold text-purple-800">Detected Sound/Signal:</span> "{latestTranscript}"
            <div className="mt-1 text-[11px] text-purple-600">Risk Confidence: {distressConfidence}%</div>
          </div>
        )}

        <div className="my-5 flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 py-2 px-3 rounded-full border border-amber-200">
          <span>Auto-escalating to Emergency SOS in:</span>
          <span className="font-mono text-sm font-black text-amber-900 bg-white px-2 py-0.5 rounded-md border border-amber-300">
            {secondsRemaining}s
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            onClick={() => respondToAreYouSafe(true)}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            I Am Safe
          </button>

          <button
            onClick={() => respondToAreYouSafe(false)}
            className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            Send Help (SOS)
          </button>
        </div>
      </div>
    </div>
  );
};
