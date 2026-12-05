import React from 'react';
import { useSafety } from '../../context/SafetyContext';
import { Bell, CheckCircle2, AlertTriangle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useSafety();

  if (!toastMessage) return null;

  const isAlert = toastMessage.includes('🚨') || toastMessage.includes('⚠️');
  const isSuccess = toastMessage.includes('🎉') || toastMessage.includes('Awesome') || toastMessage.includes('Safe');

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm sm:max-w-md w-full animate-in fade-in slide-in-from-top-3 duration-300 pointer-events-none">
      <div
        className={`pointer-events-auto p-4 rounded-2xl shadow-xl border backdrop-blur-md flex items-start gap-3 ${
          isAlert
            ? 'bg-red-950/90 border-red-500/50 text-red-50'
            : isSuccess
            ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-50'
            : 'bg-purple-950/90 border-purple-500/50 text-purple-50'
        }`}
      >
        <div className="mt-0.5 shrink-0">
          {isAlert ? (
            <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
          ) : isSuccess ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <Bell className="w-5 h-5 text-purple-300" />
          )}
        </div>
        <div className="flex-1 text-sm font-medium leading-relaxed">{toastMessage}</div>
      </div>
    </div>
  );
};
