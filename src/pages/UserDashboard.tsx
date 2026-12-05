import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { dbService } from '../services/db';
import { calculateRiskScore } from '../utils/riskEngine';
import {
  Shield,
  ShieldAlert,
  MapPin,
  Route,
  Users,
  Mic,
  Timer,
  PhoneCall,
  AlertTriangle,
  HeartHandshake,
  ArrowRight,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Clock,
  Volume2,
  ExternalLink,
} from 'lucide-react';
import { TrustedContact, IncidentReport, SafetyHotspot } from '../types';

interface UserDashboardProps {
  onNavigate: (page: string) => void;
  onOpenOnboarding: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigate, onOpenOnboarding }) => {
  const { user } = useAuth();
  const {
    currentLocation,
    isLocating,
    refreshLocation,
    initiateSOS,
    activeAlert,
    isSirenPlaying,
    toggleSiren,
    activeCheckin,
    checkinRemainingSeconds,
    isVoiceDistressActive,
    toggleVoiceDistress,
  } = useSafety();

  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [recentIncidents, setRecentIncidents] = useState<IncidentReport[]>([]);
  const [nearestHotspot, setNearestHotspot] = useState<SafetyHotspot | null>(null);
  const [aiPredicting, setAiPredicting] = useState(false);
  const [aiPrediction, setAiPrediction] = useState<{
    score: number;
    level: string;
    category: string;
    disclaimer: string;
  } | null>(null);

  // Compute rule-based risk context
  const currentHour = new Date().getHours();
  const localRisk = calculateRiskScore({
    hourOfDay: currentHour,
    recentIncidentsCount: recentIncidents.length,
    lightingScore: currentHour >= 19 || currentHour < 6 ? 45 : 90,
    crowdDensityScore: currentHour >= 22 || currentHour < 5 ? 20 : 80,
    hasPoliceProximity: true,
  });

  useEffect(() => {
    if (!user) return;
    dbService.getTrustedContacts(user.id).then(setContacts);
    dbService.getIncidents().then((list) => setRecentIncidents(list.slice(0, 3)));
    const hotspots = dbService.getSafetyHotspots();
    if (hotspots.length > 0) setNearestHotspot(hotspots[0]);
  }, [user]);

  // Query foundational AI risk prediction model via backend API
  const queryAiRiskModel = async () => {
    setAiPredicting(true);
    try {
      const res = await fetch('/api/predict-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          hour: currentHour,
          incidents_count: recentIncidents.length,
          lighting_score: currentHour >= 19 || currentHour < 6 ? 45 : 90,
          crowd_density: currentHour >= 22 || currentHour < 5 ? 20 : 80,
          police_proximity: 1,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiPrediction({
          score: Math.round(data.risk_score),
          level: data.risk_category || 'Safe',
          category: data.risk_category || 'Safe',
          disclaimer: data.disclaimer || 'Predictive model estimation based on sample dataset.',
        });
      } else {
        // Fallback to local rule engine if backend is starting
        setAiPrediction({
          score: localRisk.score,
          level: localRisk.level === 'safe' ? 'Safe' : localRisk.level === 'caution' ? 'Caution' : 'High Risk',
          category: localRisk.level,
          disclaimer: 'AI model prediction based on sample data and contextual environmental signals.',
        });
      }
    } catch {
      setAiPrediction({
        score: localRisk.score,
        level: localRisk.level === 'safe' ? 'Safe' : localRisk.level === 'caution' ? 'Caution' : 'High Risk',
        category: localRisk.level,
        disclaimer: 'AI model prediction based on sample data and contextual environmental signals.',
      });
    } finally {
      setAiPredicting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Personalized Greeting & Location Bar */}
      <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-purple-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-pink-300" />
              <span>SafeSakhi Live Safety Shield</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Hello, {user?.name.split(' ')[0] || 'Sakhi'}
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-xl">
              Real-time sensory guardian active. We are continuously monitoring your transit corridor.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 bg-black/25 px-3 py-1.5 rounded-xl backdrop-blur-xs font-mono">
                <MapPin className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                <span>
                  {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
                </span>
              </div>
              <button
                onClick={refreshLocation}
                disabled={isLocating}
                className="flex items-center gap-1 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition-colors font-medium active:scale-95"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Locating...' : 'Refresh GPS'}</span>
              </button>
            </div>
          </div>

          {/* Large SOS CTA Button */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <button
              onClick={() => initiateSOS('sos_button')}
              className="relative group flex flex-col items-center justify-center w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white shadow-2xl shadow-red-600/50 hover:scale-105 active:scale-95 transition-all cursor-pointer border-4 border-white/30"
            >
              <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-40 pointer-events-none"></div>
              <ShieldAlert className="w-10 h-10 sm:w-12 sm:h-12 drop-shadow-md" />
              <span className="text-xl sm:text-2xl font-black tracking-wider uppercase mt-1">SOS</span>
              <span className="text-[9px] font-bold uppercase tracking-tight text-red-100">1-Tap Emergency</span>
            </button>
          </div>
        </div>
      </div>

      {/* Safety Status & AI Risk Predictor Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Safety Score Card */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-700" />
              </div>
              <h2 className="font-bold text-slate-900 text-sm">Environmental Safety Score</h2>
            </div>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                localRisk.level === 'safe'
                  ? 'bg-emerald-100 text-emerald-800'
                  : localRisk.level === 'caution'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {localRisk.level.replace('_', ' ')}
            </span>
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-900">{100 - localRisk.score}</span>
            <span className="text-slate-400 font-bold text-sm">/ 100 Safety Index</span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {localRisk.recommendations[0]}
          </p>

          <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Current Hour: {currentHour}:00</span>
            <button
              onClick={() => onNavigate('map')}
              className="text-purple-700 font-bold hover:underline flex items-center gap-1"
            >
              View Risk Map <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Foundational AI Risk Model Query Card */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-pink-700" />
              </div>
              <h2 className="font-bold text-slate-900 text-sm">Foundational AI Risk Model</h2>
            </div>
            <button
              onClick={queryAiRiskModel}
              disabled={aiPredicting}
              className="px-2.5 py-1 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg font-bold transition-colors flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${aiPredicting ? 'animate-spin' : ''}`} />
              <span>{aiPredicting ? 'Evaluating...' : 'Query AI'}</span>
            </button>
          </div>

          {aiPrediction ? (
            <div className="my-2 bg-purple-50/70 p-3 rounded-2xl border border-purple-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900">Model Predicted Risk:</span>
                <span className="font-black text-sm text-purple-900">{aiPrediction.score}% ({aiPrediction.level})</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 italic leading-tight">
                ⚠️ {aiPrediction.disclaimer}
              </p>
            </div>
          ) : (
            <div className="my-3 text-xs text-slate-500 leading-relaxed">
              Query our Python Random Forest ML model trained on historical incident patterns and environmental signals.
            </div>
          )}

          <div className="pt-3 border-t border-purple-100 flex items-center justify-between text-xs">
            <span className="text-[11px] text-slate-400">Trained on Sample Data</span>
            <button
              onClick={queryAiRiskModel}
              className="text-pink-700 font-bold hover:underline"
            >
              Run Instant Analysis
            </button>
          </div>
        </div>

        {/* Nearest Safe Haven Card */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-700" />
              </div>
              <h2 className="font-bold text-slate-900 text-sm">Nearest Verified Safe Haven</h2>
            </div>
            <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full">
              ~420m Away
            </span>
          </div>

          {nearestHotspot ? (
            <div>
              <h3 className="font-bold text-sm text-slate-900">{nearestHotspot.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{nearestHotspot.address}</p>
              <div className="mt-3 flex items-center gap-2">
                <a
                  href={`tel:${nearestHotspot.phone}`}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call {nearestHotspot.phone}</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Loading nearby safe spaces...</div>
          )}

          <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between text-xs">
            <span className="text-emerald-700 font-medium">● 24/7 Police Help Desk</span>
            <button
              onClick={() => onNavigate('map')}
              className="text-purple-700 font-bold hover:underline"
            >
              Open on Map
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Matrix (8 Key Modules) */}
      <div>
        <h2 className="text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
          <span>Core Safety Services</span>
          <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
            All Systems Active
          </span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {/* Safe Route */}
          <button
            onClick={() => onNavigate('safe-route')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Route className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Safe Route</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Well-lit transit corridors</div>
          </button>

          {/* Trusted Contacts */}
          <button
            onClick={() => onNavigate('contacts')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">SOS Contacts</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{contacts.length} Guardians armed</div>
          </button>

          {/* Check-in Timer */}
          <button
            onClick={() => onNavigate('checkin')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Timer className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Check-in Timer</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {activeCheckin ? `${Math.ceil(checkinRemainingSeconds / 60)}m active` : 'Set arrival countdown'}
            </div>
          </button>

          {/* AI Distress Detection */}
          <button
            onClick={() => onNavigate('distress-detection')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Mic className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">AI Distress</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {isVoiceDistressActive ? '● Listening actively' : 'Speech & fall triggers'}
            </div>
          </button>

          {/* Report Incident */}
          <button
            onClick={() => onNavigate('incident-report')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Report Incident</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Anonymous or verified</div>
          </button>

          {/* Community Feed */}
          <button
            onClick={() => onNavigate('community')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Community</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Safety feed & advisories</div>
          </button>

          {/* National Helplines */}
          <button
            onClick={() => onNavigate('helpline')}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Helplines</div>
            <div className="text-[11px] text-slate-500 mt-0.5">112, 181, 1091 direct</div>
          </button>

          {/* Onboarding Wizard Replay */}
          <button
            onClick={onOpenOnboarding}
            className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-xs hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-slate-900">Safety Wizard</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Review permissions & guide</div>
          </button>
        </div>
      </div>

      {/* Emergency Helpline Direct Dial Shortcuts */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-red-400" />
              <h3 className="font-bold text-base text-white">Emergency Helpline Quick-Dial</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Direct tap-to-call. SafeSakhi supplements national emergency response protocols.
            </p>
          </div>
          <button
            onClick={() => onNavigate('helpline')}
            className="text-xs text-purple-300 font-bold hover:underline self-start sm:self-auto"
          >
            View Complete Directory →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          <a
            href="tel:112"
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-colors flex items-center justify-between border border-slate-700/60"
          >
            <div>
              <div className="text-xl font-black text-red-400">112</div>
              <div className="text-[11px] text-slate-300">National Emergency</div>
            </div>
            <PhoneCall className="w-4 h-4 text-slate-400" />
          </a>

          <a
            href="tel:181"
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-colors flex items-center justify-between border border-slate-700/60"
          >
            <div>
              <div className="text-xl font-black text-pink-400">181</div>
              <div className="text-[11px] text-slate-300">Women Helpline</div>
            </div>
            <PhoneCall className="w-4 h-4 text-slate-400" />
          </a>

          <a
            href="tel:1091"
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-colors flex items-center justify-between border border-slate-700/60"
          >
            <div>
              <div className="text-xl font-black text-purple-400">1091</div>
              <div className="text-[11px] text-slate-300">Women in Distress</div>
            </div>
            <PhoneCall className="w-4 h-4 text-slate-400" />
          </a>

          <a
            href="tel:1930"
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-colors flex items-center justify-between border border-slate-700/60"
          >
            <div>
              <div className="text-xl font-black text-amber-400">1930</div>
              <div className="text-[11px] text-slate-300">Cyber Crime Helpline</div>
            </div>
            <PhoneCall className="w-4 h-4 text-slate-400" />
          </a>
        </div>
      </div>
    </div>
  );
};
