import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSafety } from '../../context/SafetyContext';
import {
  Shield,
  MapPin,
  Mic,
  Bell,
  Lock,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  Heart,
  Globe,
} from 'lucide-react';
import { dbService } from '../../services/db';

interface OnboardingWizardProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete, onSkip }) => {
  const { user, updateProfile, updatePermissions } = useAuth();
  const { refreshLocation, showToast } = useSafety();

  const [step, setStep] = useState(1);
  const totalSteps = 6;

  // Form states during onboarding
  const [preferredLanguage, setPreferredLanguage] = useState(user?.language || 'en');
  const [emergencyNote, setEmergencyNote] = useState(user?.emergencyNote || '');
  const [primaryContactName, setPrimaryContactName] = useState('Sunita Sharma (Mother)');
  const [primaryContactPhone, setPrimaryContactPhone] = useState('+91 98765 11111');
  const [primaryContactRelation, setPrimaryContactRelation] = useState<'Parent' | 'Sibling' | 'Partner' | 'Friend'>('Parent');

  // Permission states
  const [locationGranted, setLocationGranted] = useState(user?.permissions.location ?? true);
  const [micGranted, setMicGranted] = useState(user?.permissions.microphone ?? false);
  const [notifGranted, setNotifGranted] = useState(user?.permissions.notifications ?? true);

  // Consent checkbox
  const [consentAccepted, setConsentAccepted] = useState(false);

  const requestLocationPerm = async () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setLocationGranted(true);
          updatePermissions({ location: true });
          refreshLocation();
          showToast('✓ Precise location permission granted!');
        },
        () => {
          setLocationGranted(false);
          showToast('Location permission denied or unavailable in iframe. Safe mode enabled.');
        }
      );
    } else {
      setLocationGranted(true);
    }
  };

  const requestMicPerm = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        setMicGranted(true);
        updatePermissions({ microphone: true });
        showToast('✓ Microphone access granted for hands-free distress recognition.');
      } else {
        setMicGranted(true);
        updatePermissions({ microphone: true });
        showToast('✓ Microphone simulated mode enabled.');
      }
    } catch (e) {
      setMicGranted(false);
      showToast('Microphone permission blocked or unavailable. Manual SOS remains active.');
    }
  };

  const requestNotifPerm = async () => {
    if ('Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        if (res === 'granted') {
          setNotifGranted(true);
          updatePermissions({ notifications: true });
          showToast('✓ Browser notifications enabled for safety alerts.');
        } else {
          setNotifGranted(false);
          showToast('Notifications blocked. In-app alerts will be displayed.');
        }
      } catch {
        setNotifGranted(true);
      }
    } else {
      setNotifGranted(true);
    }
  };

  const handleFinish = async () => {
    if (user) {
      await updateProfile({
        language: preferredLanguage,
        emergencyNote,
        permissions: {
          location: locationGranted,
          microphone: micGranted,
          notifications: notifGranted,
        },
      });

      // Save initial primary contact if not already saved
      if (primaryContactName && primaryContactPhone) {
        try {
          await dbService.addTrustedContact({
            userId: user.id,
            name: primaryContactName,
            phone: primaryContactPhone,
            relationship: primaryContactRelation,
            priority: 1,
            isVerified: true,
            notifyViaSms: true,
            notifyViaWhatsapp: true,
            notifyViaCall: true,
          });
        } catch (e) {
          console.warn('Contact onboarding notice:', e);
        }
      }
    }

    localStorage.setItem('safesakhi_onboarding_completed', 'true');
    showToast('🎉 SafeSakhi personalized setup completed! Welcome aboard.');
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/70 backdrop-blur-md overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-purple-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Progress Header */}
        <div className="flex items-center justify-between pb-4 border-b border-purple-100 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
              {step}/{totalSteps}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-purple-600">Onboarding Setup</span>
              <h2 className="text-sm font-bold text-slate-800">
                {step === 1 && 'Welcome to SafeSakhi'}
                {step === 2 && 'AI Risk Prediction'}
                {step === 3 && 'Distress Detection & SOS'}
                {step === 4 && 'Sensory & Privacy Permissions'}
                {step === 5 && 'Guardian SOS Contact'}
                {step === 6 && 'Consent & Safety Activation'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i + 1 === step
                    ? 'w-6 bg-purple-600'
                    : i + 1 < step
                    ? 'w-3 bg-purple-300'
                    : 'w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Welcome & Mission */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-purple-700 to-pink-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-purple-600/30">
              <Shield className="w-8 h-8" />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Your AI Guardian Companion</h3>
              <p className="text-sm text-purple-700 font-bold mt-1">"Predict Risk • Detect Distress • Respond Instantly"</p>
              <p className="text-xs text-slate-600 mt-3 leading-relaxed max-w-md mx-auto">
                SafeSakhi replaces reactive panic with proactive intelligence. Over the next 60 seconds, we will tailor
                your safety parameters, configure your trusted circle, and arm device sensors.
              </p>
            </div>

            <div className="mt-6 bg-purple-50 p-4 rounded-2xl border border-purple-100 space-y-3">
              <label className="block text-xs font-bold text-slate-700">Select Preferred Language / भाषा</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { code: 'en', label: 'English' },
                  { code: 'hi', label: 'हिंदी (Hindi)' },
                  { code: 'bn', label: 'বাংলা (Bengali)' },
                  { code: 'mr', label: 'मराठी (Marathi)' },
                  { code: 'ta', label: 'தமிழ் (Tamil)' },
                  { code: 'te', label: 'తెలుగు (Telugu)' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setPreferredLanguage(lang.code)}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all text-center ${
                      preferredLanguage === lang.code
                        ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                        : 'bg-white text-slate-700 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Risk Prediction Feature Explanation */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
              <MapPin className="w-7 h-7" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">How AI Risk Prediction Works</h3>
              <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto">
                SafeSakhi calculates real-time threat scores (0–100) before you enter an area.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Environmental Factors</h4>
                  <p className="text-[11px] text-slate-600">
                    Ingests street illumination levels, crowd footfall density, and time of day (dusk vs late night).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Historical & Community Reports</h4>
                  <p className="text-[11px] text-slate-600">
                    Aggregates verified harassment, stalking, and dark spot reports submitted by community members.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Safe Haven Proximity</h4>
                  <p className="text-[11px] text-slate-600">
                    Detects nearest 24/7 police kiosks, Pink booths, hospitals, and pharmacies along your route.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Sample Data Disclosure:</strong> Initial risk ratings are predictive indicators trained on historical
                statistical samples, not verified real-world ground truth.
              </span>
            </div>
          </div>
        )}

        {/* Step 3: Distress Detection & SOS */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">Distress Detection & 5-Second SOS</h3>
              <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto">
                Automatic protection mechanisms when you cannot reach for your phone screen.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-100">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-900 mb-1">
                  <Mic className="w-4 h-4 text-purple-700" />
                  <span>Voice Distress Keywords</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Understands trigger phrases like "Bachao", "Save me", "Help", and "Chodo" in English & Hindi.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-pink-50 border border-pink-100">
                <div className="flex items-center gap-2 text-xs font-bold text-pink-900 mb-1">
                  <Shield className="w-4 h-4 text-pink-700" />
                  <span>Violent Fall / Motion Alert</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Detects aggressive shaking or sudden impact deceleration indicative of a struggle or accident.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-100 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span>"Are You Safe?" 15-Second Safeguard</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  If potential distress is detected, a 15-second confirmation dialog pops up. If you do not tap "I am Safe",
                  the system automatically escalates into full Emergency SOS.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Device Permissions */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">Required Device Permissions</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                SafeSakhi requests permissions transparently. You can modify these anytime in Profile Settings.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {/* Location Permission */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-purple-100 text-purple-700 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Live GPS Coordinates</h4>
                    <p className="text-[11px] text-slate-500">
                      Required for live route safety scoring and sending coordinates during SOS.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestLocationPerm}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                    locationGranted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-purple-700 hover:bg-purple-800 text-white'
                  }`}
                >
                  {locationGranted ? '✓ Enabled' : 'Allow GPS'}
                </button>
              </div>

              {/* Microphone Permission */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-pink-100 text-pink-700 mt-0.5">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Microphone (Audio Analysis)</h4>
                    <p className="text-[11px] text-slate-500">
                      Processed on-device to detect emergency distress trigger words. No recording stored.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestMicPerm}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                    micGranted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-purple-700 hover:bg-purple-800 text-white'
                  }`}
                >
                  {micGranted ? '✓ Enabled' : 'Allow Mic'}
                </button>
              </div>

              {/* Notification Permission */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700 mt-0.5">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Push & System Alerts</h4>
                    <p className="text-[11px] text-slate-500">
                      Alerts for countdown timer expirations, nearby danger alerts, and SOS confirmations.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestNotifPerm}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                    notifGranted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-purple-700 hover:bg-purple-800 text-white'
                  }`}
                >
                  {notifGranted ? '✓ Enabled' : 'Allow Alerts'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Primary SOS Contact Setup */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">Primary Emergency Contact</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                This person will receive an instant priority SMS/WhatsApp alert with your GPS coordinates whenever SOS triggers.
              </p>
            </div>

            <div className="space-y-3 pt-2 bg-purple-50/70 p-4 rounded-2xl border border-purple-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  value={primaryContactName}
                  onChange={(e) => setPrimaryContactName(e.target.value)}
                  placeholder="e.g. Sunita Sharma (Mother)"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (with Country Code)</label>
                <input
                  type="tel"
                  value={primaryContactPhone}
                  onChange={(e) => setPrimaryContactPhone(e.target.value)}
                  placeholder="+91 98765 11111"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Relationship</label>
                <select
                  value={primaryContactRelation}
                  onChange={(e) => setPrimaryContactRelation(e.target.value as any)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  <option value="Parent">Parent (Mother / Father)</option>
                  <option value="Sibling">Sibling (Brother / Sister)</option>
                  <option value="Partner">Partner / Spouse</option>
                  <option value="Friend">Best Friend</option>
                  <option value="Guardian">Guardian</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Medical / Emergency Note (Optional)</label>
                <input
                  type="text"
                  value={emergencyNote}
                  onChange={(e) => setEmergencyNote(e.target.value)}
                  placeholder="e.g. Asthma patient, allergic to penicillin"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Privacy Consent Screen */}
        {step === 6 && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-900">Privacy & Consent Agreement</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                SafeSakhi is founded on zero-surveillance principles.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2 max-h-48 overflow-y-auto leading-relaxed">
              <p className="font-semibold text-slate-800">1. On-Device Sensory Processing:</p>
              <p>
                Microphone audio streams are analyzed directly inside your browser sandbox. Audio recordings are never uploaded,
                sold, or retained on remote servers.
              </p>
              <p className="font-semibold text-slate-800">2. Emergency Location Disclosure:</p>
              <p>
                Your GPS coordinates are shared exclusively with your designated SOS contacts and active responder services
                during an active SOS session.
              </p>
              <p className="font-semibold text-slate-800">3. Supplementary Nature of Platform:</p>
              <p>
                SafeSakhi supplements existing emergency systems. In extreme danger, always directly contact official national
                helplines (112 in India, 911 in US) when feasible.
              </p>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-2xl border border-purple-200 bg-purple-50/60 hover:bg-purple-50 transition-colors">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-purple-700 rounded border-purple-300 focus:ring-purple-600"
                />
                <span className="text-xs font-semibold text-purple-950">
                  I accept the SafeSakhi Privacy Policy and consent to sensory processing for proactive safety protection.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-purple-100 mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSkip}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              Skip to Dashboard
            </button>
          )}

          {step < totalSteps ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-700/20 flex items-center gap-1.5 transition-transform active:scale-95 ml-auto"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!consentAccepted}
              onClick={handleFinish}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition-transform active:scale-95 ml-auto ${
                consentAccepted
                  ? 'bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white shadow-purple-600/30'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Activate SafeSakhi Protection</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
