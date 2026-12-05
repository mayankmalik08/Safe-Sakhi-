import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import {
  Shield,
  ShieldAlert,
  Mic,
  Route,
  Users,
  PhoneCall,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Lock,
  Eye,
  Radio,
  MapPin,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { loginAsDemoUser, loginAsDemoAdmin } = useAuth();
  const { initiateSOS } = useSafety();

  const handleLaunchUserDemo = () => {
    loginAsDemoUser();
    onNavigate('dashboard');
  };

  const handleLaunchAdminDemo = () => {
    loginAsDemoAdmin();
    onNavigate('admin');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-purple-50 text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Ambient decorative blobs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-purple-300/30 via-pink-200/25 to-indigo-200/20 blur-3xl pointer-events-none -z-10 rounded-full"></div>

        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-purple-900 text-xs font-bold mb-6 shadow-xs animate-in fade-in slide-in-from-top-2 duration-500">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>Next-Generation Women Safety & Threat Prevention Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-tight sm:leading-none">
            Safe<span className="text-purple-700">Sakhi</span>
          </h1>

          <div className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-purple-800 via-pink-700 to-rose-600 bg-clip-text text-transparent mt-3 mb-4 tracking-tight">
            "Predict Risk • Detect Distress • Respond Instantly"
          </div>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
            A proactive safety companion that monitors environmental risks in real time, recognizes voice distress
            signals, navigates illuminated safe routes, and coordinates instant multi-channel SOS emergency assistance.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
            <button
              onClick={handleLaunchUserDemo}
              className="w-full sm:w-auto px-6 py-3.5 bg-purple-700 hover:bg-purple-800 text-white rounded-2xl font-bold text-sm sm:text-base shadow-lg shadow-purple-700/25 flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <span>Launch User Safety App</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleLaunchAdminDemo}
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-purple-50 text-purple-900 rounded-2xl font-bold text-sm sm:text-base border border-purple-200 shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <span>Admin Command Desk</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Instant Demo Sign-in
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> No Hardware Required
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Zero Data Selling
            </span>
          </div>
        </div>

        {/* Live Interactive Hero Preview Card */}
        <div className="mt-12 max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-purple-100 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-purple-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Radio className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Active Live Guardian</span>
                <h3 className="text-xl font-black text-slate-900">Current Context: Connaught Circle Sector 3</h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-slate-500 font-medium">Current Composite Score</div>
                <div className="text-lg font-black text-emerald-600">82/100 (Safe Zone)</div>
              </div>
              <button
                onClick={() => {
                  loginAsDemoUser();
                  onNavigate('sos');
                  initiateSOS('sos_button');
                }}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-xs shadow-md shadow-red-600/30 flex items-center gap-1.5 active:scale-95 transition-transform"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>TEST 1-TAP SOS</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
              <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
                <MapPin className="w-4 h-4 text-purple-700" />
                <span>Predictive Risk Map</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Evaluates lighting, crowd density, time of night, and verified reports to avoid dark zones.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-pink-50/70 border border-pink-100">
              <div className="flex items-center gap-2 text-pink-900 font-bold text-sm">
                <Mic className="w-4 h-4 text-pink-700" />
                <span>Hands-Free Speech AI</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Recognizes whispered or yelled distress terms ("Bachao", "Help", "Madad") even when screen is locked.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <Route className="w-4 h-4 text-amber-700" />
                <span>Well-Lit Safe Routing</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Calculates navigation corridors prioritizing police booths, 24/7 pharmacies, and CCTV illumination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto border-t border-purple-100">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Proactive Protection Suite</h2>
          <p className="text-slate-600 text-sm mt-2">
            Engineered to intervene before an emergency occurs, and mobilize instant help if danger strikes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6 text-purple-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">5-Second Emergency SOS</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Dispatches encrypted live tracking links, sends simulated WhatsApp & SMS alerts to your top 5 trusted contacts,
              and arms a high-decibel audible synthesizer alarm to deter perpetrators.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center mb-4">
              <Mic className="w-6 h-6 text-pink-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Automatic Distress Detection</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Monitors speech audio for multi-lingual distress signals and simulates violent deceleration or falls.
              Triggers a 15-second "Are you safe?" prompt with auto-escalation.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
              <Route className="w-6 h-6 text-indigo-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Safe Route Finder</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Do not take unlit shortcuts. Our routing engine grades streets using crowd density, street lighting,
              and nearby police presence to recommend the safest transit path.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-rose-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Trusted SOS Circle</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Onboard up to 5 prioritized guardian contacts. Set custom notification preferences (SMS, WhatsApp, Direct Call),
              and test alert connectivity anytime with one tap.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-amber-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Anonymous Incident Reporting</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Report harassment, stalking, or dark spots without revealing your identity. Community reports update real-time
              danger zones to protect other women travelers.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
              <PhoneCall className="w-6 h-6 text-emerald-700" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">National Helpline Directory</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Direct tap-to-call integrations with 112 National Emergency, 181 Women Helpline, 1091 Women in Distress,
              and 1930 Cybercrime response teams.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Transparency Note */}
      <section className="py-12 px-4 sm:px-6 max-w-4xl mx-auto text-center">
        <div className="p-6 rounded-3xl bg-purple-100/60 border border-purple-200">
          <div className="flex items-center justify-center gap-2 text-purple-900 font-bold text-sm mb-2">
            <Eye className="w-4 h-4 text-purple-700" />
            <span>Ethical AI & Device Privacy Pledge</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
            SafeSakhi processes sensory audio, speech transcripts, and GPS location locally in your browser.
            No persistent audio is uploaded or stored. SOS alerts are shared strictly with your designated circle of trusted contacts.
            SafeSakhi is designed to supplement, not replace, primary emergency helplines such as 112.
          </p>
        </div>
      </section>
    </div>
  );
};
