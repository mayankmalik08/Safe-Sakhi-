import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import {
  ShieldAlert,
  MapPin,
  Share2,
  Volume2,
  VolumeX,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Copy,
  Clock,
  Battery,
  AlertTriangle,
  Radio,
  ExternalLink,
} from 'lucide-react';

interface EmergencySosPageProps {
  onNavigate: (page: string) => void;
}

export const EmergencySosPage: React.FC<EmergencySosPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    activeAlert,
    initiateSOS,
    resolveActiveSOS,
    cancelActiveSOS,
    isSirenPlaying,
    toggleSiren,
    currentLocation,
    showToast,
  } = useSafety();

  const [resolvePin, setResolvePin] = useState('1234');
  const [resolveReason, setResolveReason] = useState('Reached safe location with security');
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Accidental button press');

  const handleCopyLink = () => {
    if (!activeAlert) return;
    navigator.clipboard.writeText(activeAlert.shareableTrackingUrl);
    showToast('✓ Live tracking link copied to clipboard!');
  };

  const handleConfirmResolve = async () => {
    const success = await resolveActiveSOS(resolveReason, resolvePin);
    if (success) {
      setResolveModalOpen(false);
    }
  };

  const handleConfirmCancel = async () => {
    await cancelActiveSOS(cancelReason);
    setCancelModalOpen(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Disclaimer Banner */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold text-amber-950">Prototype Simulation Notice:</strong> Emergency broadcasts
          and contact dispatches in this system are executed via simulated workflows. Real emergency personnel (112)
          are not dispatched unless explicitly authorized in production environments.
        </div>
      </div>

      {activeAlert ? (
        /* Active Emergency State */
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Pulsing Emergency Card */}
          <div className="bg-gradient-to-r from-red-600 via-rose-700 to-red-800 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border-4 border-red-400">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-red-500/60">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white text-red-700 flex items-center justify-center font-black shadow-lg animate-pulse">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
                    <span className="text-xs uppercase tracking-widest font-black text-red-200">
                      LIVE EMERGENCY INCIDENT
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                    Incident ID: #{activeAlert.id.slice(-8)}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleSiren}
                  className={`px-4 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-2 transition-all ${
                    isSirenPlaying
                      ? 'bg-white text-red-700 animate-bounce'
                      : 'bg-red-950 text-red-200 hover:bg-red-900'
                  }`}
                >
                  {isSirenPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isSirenPlaying ? 'SILENCE SIREN' : 'TRIGGER SIREN'}</span>
                </button>
              </div>
            </div>

            {/* GPS & Dispatch details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-xs">
              <div className="bg-red-950/40 p-3.5 rounded-2xl backdrop-blur-xs border border-red-400/30">
                <div className="text-red-200 font-bold mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Live GPS Coordinates
                </div>
                <div className="font-mono text-white text-sm font-black">
                  {activeAlert.latitude.toFixed(5)}, {activeAlert.longitude.toFixed(5)}
                </div>
                <div className="text-[11px] text-red-200 mt-0.5">±12m radius accuracy</div>
              </div>

              <div className="bg-red-950/40 p-3.5 rounded-2xl backdrop-blur-xs border border-red-400/30">
                <div className="text-red-200 font-bold mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Triggered Timestamp
                </div>
                <div className="font-mono text-white text-sm font-black">
                  {new Date(activeAlert.timestamp).toLocaleTimeString()}
                </div>
                <div className="text-[11px] text-red-200 mt-0.5">Trigger: {activeAlert.triggerType.replace('_', ' ')}</div>
              </div>

              <div className="bg-red-950/40 p-3.5 rounded-2xl backdrop-blur-xs border border-red-400/30">
                <div className="text-red-200 font-bold mb-1 flex items-center gap-1.5">
                  <Battery className="w-3.5 h-3.5" /> Device Diagnostics
                </div>
                <div className="font-mono text-white text-sm font-black">
                  Battery {activeAlert.batteryLevel || 88}%
                </div>
                <div className="text-[11px] text-red-200 mt-0.5">GPS Signal: High Precision</div>
              </div>
            </div>

            {/* Live Shareable Link */}
            <div className="mt-6 bg-white/10 p-4 rounded-2xl border border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="w-full truncate text-xs">
                <span className="text-red-200 block text-[11px] font-bold">Public Emergency Tracking URL:</span>
                <span className="font-mono font-medium text-white truncate">{activeAlert.shareableTrackingUrl}</span>
              </div>
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 bg-white text-red-700 hover:bg-red-50 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>

          {/* Trusted Contacts Simulated Delivery Log */}
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
            <h3 className="font-black text-slate-900 text-base mb-1">Emergency Notification Dispatch Log</h3>
            <p className="text-xs text-slate-500 mb-4">
              Real-time delivery status to your prioritized emergency guardian circle:
            </p>

            <div className="space-y-3">
              {activeAlert.contactNotificationLog.map((log, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-slate-900">{log.contactName}</div>
                      <div className="text-slate-500 font-mono text-[11px]">{log.contactPhone}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-700">
                      via {log.channel}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Incident Resolution & False Alarm Controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setResolveModalOpen(true)}
              className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>I Am Safe (Resolve Incident with PIN)</span>
            </button>

            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm border border-slate-300 flex items-center justify-center gap-2 transition-colors"
            >
              <XCircle className="w-5 h-5 text-slate-400" />
              <span>Cancel (False Alarm)</span>
            </button>
          </div>
        </div>
      ) : (
        /* Standby State: Big SOS Trigger */
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-purple-100 shadow-xl text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
            <Radio className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
              Guardian Ready • Standby Mode
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-3">
              One-Tap Emergency SOS
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
              Arming SOS starts a 5-second cancelable window, alerts your trusted circle with live GPS, and triggers
              the high-frequency siren synthesizer.
            </p>
          </div>

          <div className="py-4">
            <button
              onClick={() => initiateSOS('sos_button')}
              className="w-44 h-44 rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white shadow-2xl shadow-red-600/40 hover:scale-105 active:scale-90 transition-all mx-auto flex flex-col items-center justify-center border-8 border-red-100 cursor-pointer"
            >
              <ShieldAlert className="w-16 h-16" />
              <span className="text-2xl font-black uppercase tracking-wider mt-1">SOS</span>
              <span className="text-[10px] font-bold text-red-100 uppercase tracking-widest">Hold / Tap</span>
            </button>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
            <div className="font-bold text-slate-800">Current Standby Location:</div>
            <div className="font-mono text-purple-700">
              {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
            </div>
            <div className="text-[11px] text-slate-400">GPS Signal Locked • ±12m Accuracy</div>
          </div>
        </div>
      )}

      {/* Resolve Incident Dialog */}
      {resolveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-black text-xl text-slate-900">Confirm You Are Safe</h3>
            <p className="text-xs text-slate-600">
              Enter your 4-digit security PIN to confirm you are safe and cancel active emergency notifications.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Safety Verification PIN</label>
              <input
                type="password"
                maxLength={4}
                value={resolvePin}
                onChange={(e) => setResolvePin(e.target.value)}
                placeholder="1234"
                className="w-full text-center text-xl font-bold tracking-widest py-2.5 border rounded-xl"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Default test PIN: 1234</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Note for Contacts</label>
              <input
                type="text"
                value={resolveReason}
                onChange={(e) => setResolveReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleConfirmResolve}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
              >
                Resolve Alert & Silence Siren
              </button>
              <button
                onClick={() => setResolveModalOpen(false)}
                className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel False Alarm Dialog */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-black text-xl text-slate-900">Cancel SOS (False Alarm)</h3>
            <p className="text-xs text-slate-600">
              An apology and status update will be dispatched to your trusted contacts.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Cancellation</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleConfirmCancel}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                Confirm False Alarm
              </button>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
