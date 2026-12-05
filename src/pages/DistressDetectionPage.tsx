import React, { useState } from 'react';
import { useSafety } from '../context/SafetyContext';
import { DISTRESS_KEYWORDS, analyzeSpeechDistress } from '../utils/distressDetection';
import {
  Mic,
  MicOff,
  Activity,
  Smartphone,
  Navigation,
  AlertCircle,
  ShieldAlert,
  Sparkles,
  Sliders,
  Volume2,
  Info,
  Radio,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';

interface DistressDetectionPageProps {
  onNavigate: (page: string) => void;
}

export const DistressDetectionPage: React.FC<DistressDetectionPageProps> = () => {
  const {
    isVoiceDistressActive,
    toggleVoiceDistress,
    latestTranscript,
    distressConfidence,
    simulateSensorDistress,
    simulateVoiceDistressPhrase,
    directVoiceSOSMode,
    setDirectVoiceSOSMode,
    lastVoiceTriggerReason,
    respondToAreYouSafe,
    initiateSOS,
    showToast,
  } = useSafety();

  const [threshold, setThreshold] = useState(65);
  const [customPhrase, setCustomPhrase] = useState('SafeSakhi SOS! Please help me!');
  const [liveEvaluation, setLiveEvaluation] = useState(() =>
    analyzeSpeechDistress('SafeSakhi SOS! Please help me!', 65)
  );

  const handleTestPhrase = (phrase: string) => {
    setCustomPhrase(phrase);
    const result = analyzeSpeechDistress(phrase, threshold);
    setLiveEvaluation(result);
    simulateVoiceDistressPhrase(phrase);
  };

  const handleCustomInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim()) return;
    handleTestPhrase(customPhrase);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Page Title & Mission */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-600 to-purple-600 text-white flex items-center justify-center shadow-xs">
            <Mic className="w-4 h-4" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Voice-Activated SOS & Distress Detection
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Hands-free emergency voice trigger powered by Web Speech API. Detects distress keywords like "SafeSakhi SOS" and "Help" to automatically initiate emergency protocol.
        </p>
      </div>

      {/* Hero Voice-Activated SOS Controller */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <button
                type="button"
                onClick={toggleVoiceDistress}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                  isVoiceDistressActive
                    ? 'bg-gradient-to-tr from-pink-600 to-red-600 text-white shadow-lg shadow-pink-600/30 scale-105 ring-4 ring-pink-400/20'
                    : 'bg-slate-100 text-slate-500 hover:bg-purple-100 hover:text-purple-700'
                }`}
                title={isVoiceDistressActive ? 'Tap to pause voice listening' : 'Tap to start voice SOS detection'}
              >
                {isVoiceDistressActive ? <Mic className="w-7 h-7 animate-pulse" /> : <MicOff className="w-6 h-6" />}
              </button>
              {isVoiceDistressActive && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-600 border-2 border-white"></span>
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base text-slate-900">
                  Web Speech Voice Guardian
                </h3>
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isVoiceDistressActive
                      ? 'bg-pink-100 text-pink-700 border border-pink-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isVoiceDistressActive ? 'Listening Active' : 'Standby / Inactive'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isVoiceDistressActive
                  ? 'Continuously monitoring microphone stream for emergency voice triggers...'
                  : 'Microphone is inactive. Click to enable continuous hands-free monitoring.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleVoiceDistress}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 self-start sm:self-auto ${
              isVoiceDistressActive
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                : 'bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white'
            }`}
          >
            {isVoiceDistressActive ? (
              <>
                <MicOff className="w-4 h-4 text-slate-500" />
                <span>Pause Voice Listener</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Start Hands-Free Voice SOS</span>
              </>
            )}
          </button>
        </div>

        {/* Live Audio Activity Waveform & Transcript Stream */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3 shadow-inner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className={`h-2 w-2 rounded-full ${isVoiceDistressActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
              </span>
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                Live Speech Recognition Stream (Web Speech API)
              </span>
            </div>

            {/* Waveform indicator */}
            <div className="flex items-center gap-1 h-3.5">
              {[4, 8, 14, 10, 6, 12, 16, 9, 5].map((h, i) => (
                <span
                  key={i}
                  className={`w-0.5 rounded-full transition-all duration-300 ${
                    isVoiceDistressActive ? 'bg-pink-400 animate-pulse' : 'bg-slate-700'
                  }`}
                  style={{ height: isVoiceDistressActive ? `${h}px` : '4px' }}
                />
              ))}
            </div>
          </div>

          <div className="min-h-[56px] flex items-center justify-center p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
            {latestTranscript ? (
              <p className="font-mono text-sm sm:text-base font-semibold text-pink-300">
                "{latestTranscript}"
              </p>
            ) : (
              <p className="text-xs text-slate-500 italic">
                {isVoiceDistressActive
                  ? 'Speak clearly into your microphone: Say "SafeSakhi SOS", "Help", or "Bachao"...'
                  : 'Start voice detection above, or use the interactive test buttons below.'}
              </p>
            )}
          </div>

          {lastVoiceTriggerReason && (
            <div className="text-[11px] font-mono text-purple-300 bg-purple-950/40 p-2 rounded-lg border border-purple-800/50 flex items-center gap-2">
              <Zap className="w-3 h-3 text-pink-400 shrink-0" />
              <span className="truncate">{lastVoiceTriggerReason}</span>
            </div>
          )}
        </div>

        {/* Emergency Trigger Mode Preference */}
        <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-purple-700" />
              Emergency Response Protocol Behavior
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Determine action taken when "SafeSakhi SOS" or "Help" is detected.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDirectVoiceSOSMode('immediate_countdown')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                directVoiceSOSMode === 'immediate_countdown'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              Immediate 5s SOS (Direct)
            </button>
            <button
              type="button"
              onClick={() => setDirectVoiceSOSMode('safeguard_first')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                directVoiceSOSMode === 'safeguard_first'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              Safeguard Prompt First
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Speech & Keyword Simulation Test Console */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-700" />
            <h3 className="font-black text-sm text-slate-900 uppercase tracking-wide">
              Voice SOS Keyword Test & Verification Console
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Test how the distress analyzer processes spoken words in real-time or simulate triggers without speaking:
          </p>
        </div>

        {/* Quick Clickable Speech Triggers */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleTestPhrase('SafeSakhi SOS')}
            className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Say "SafeSakhi SOS"</span>
          </button>

          <button
            type="button"
            onClick={() => handleTestPhrase('Help! Please help me!')}
            className="px-3.5 py-2 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Say "Help! Please help me!"</span>
          </button>

          <button
            type="button"
            onClick={() => handleTestPhrase('Bachao! Emergency!')}
            className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Say "Bachao! Emergency!"</span>
          </button>

          <button
            type="button"
            onClick={() => handleTestPhrase('Someone is following me, SafeSakhi SOS!')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold active:scale-95 transition-all"
          >
            "Someone is following me, SafeSakhi SOS!"
          </button>

          <button
            type="button"
            onClick={() => handleTestPhrase('I am safely home with my friends')}
            className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200 rounded-xl text-xs font-medium active:scale-95 transition-all"
          >
            "I am safely home with my friends" (Negative Test)
          </button>
        </div>

        {/* Custom Speech Input */}
        <form onSubmit={handleCustomInput} className="flex gap-2 pt-2">
          <input
            type="text"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            placeholder="Type or dictate a custom phrase to evaluate (e.g. 'Help me please', 'SafeSakhi SOS')..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-transform shrink-0 flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Evaluate Phrase</span>
          </button>
        </form>

        {/* Real-Time Diagnostic Evaluation Card */}
        {liveEvaluation && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Distress Confidence Score:</span>
                <span className="text-base font-black text-purple-700 font-mono">
                  {liveEvaluation.confidenceScore}%
                </span>
              </div>

              <div>
                {liveEvaluation.isDirectSOSTrigger ? (
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-red-100 text-red-700 border border-red-300 flex items-center gap-1 shadow-xs">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Direct SOS Emergency Trigger Activated
                  </span>
                ) : liveEvaluation.isDistressDetected ? (
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Safeguard Prompt Required
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Filtered as Ambient / Normal Speech
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="font-semibold text-slate-500">Keywords Identified:</span>
              {liveEvaluation.matchedKeywords.length > 0 ? (
                <div className="flex gap-1.5 flex-wrap">
                  {liveEvaluation.matchedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-lg bg-pink-100 text-pink-800 font-bold text-[11px] border border-pink-200 uppercase"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-400 italic">None</span>
              )}
            </div>

            <p className="text-xs text-slate-600 italic border-t border-slate-200/60 pt-2">
              {liveEvaluation.reason}
            </p>
          </div>
        )}
      </div>

      {/* Registered Trigger Keywords Reference Guide */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-4">
        <div>
          <h3 className="font-black text-sm text-slate-900">
            Acoustic Distress Vocabulary Dictionary (Hindi & English)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Keywords calibrated for rapid detection across quiet rooms, streets, and noisy transit:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-red-700 block">
              Tier 1: Direct Voice SOS Commands (Instant Emergency Protocol)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DISTRESS_KEYWORDS.filter((k) => k.isDirectEmergencyCommand).map((k) => (
                <span
                  key={k.word}
                  className="px-2.5 py-1 rounded-lg bg-white text-red-800 font-bold text-xs border border-red-200 shadow-2xs"
                >
                  "{k.word}"
                </span>
              ))}
            </div>
            <p className="text-[11px] text-red-900/70">
              Spoken command immediately initiates 5-second countdown with siren and GPS alerts.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 block">
              Tier 2: High Distress Phrases (Verification Prompt)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DISTRESS_KEYWORDS.filter((k) => !k.isDirectEmergencyCommand).map((k) => (
                <span
                  key={k.word}
                  className="px-2.5 py-1 rounded-lg bg-white text-purple-800 font-semibold text-xs border border-purple-200 shadow-2xs"
                >
                  "{k.word}"
                </span>
              ))}
            </div>
            <p className="text-[11px] text-purple-900/70">
              Evaluated with confidence scoring to prevent false alarms in casual conversations.
            </p>
          </div>
        </div>
      </div>

      {/* Kinetic & Contextual Anomaly Simulators */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-4">
        <div>
          <h3 className="font-black text-sm text-slate-900">Kinetic & Navigation Anomaly Testing</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Test multi-sensory physical anomaly detection alongside voice triggers:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => simulateSensorDistress('shake')}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-purple-50 hover:border-purple-300 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="font-bold text-xs text-slate-900">Violent Phone Shake</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Simulate rapid struggle (~34 m/s²)</div>
          </button>

          <button
            type="button"
            onClick={() => simulateSensorDistress('fall')}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-pink-50 hover:border-pink-300 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="font-bold text-xs text-slate-900">Sudden Impact / Fall</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Simulate hard impact deceleration</div>
          </button>

          <button
            type="button"
            onClick={() => simulateSensorDistress('route_deviation')}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-amber-50 hover:border-amber-300 transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="font-bold text-xs text-slate-900">Route Deviation (&gt;500m)</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Vehicle veering off safe corridor</div>
          </button>
        </div>
      </div>
    </div>
  );
};
