import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { dbService } from '../services/db';
import { analyzeSpeechDistress } from '../utils/distressDetection';
import {
  User,
  Mail,
  Smartphone,
  Heart,
  Globe,
  Shield,
  MapPin,
  Mic,
  Bell,
  Trash2,
  CheckCircle2,
  Lock,
  Sliders,
  Volume2,
  Activity,
  Sparkles,
  AlertTriangle,
  Check,
  RefreshCw,
  Zap,
  ShieldAlert,
} from 'lucide-react';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
  onOpenOnboarding: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate, onOpenOnboarding }) => {
  const { user, updateProfile, updatePermissions, updateDistressSettings } = useAuth();
  const { showToast } = useSafety();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || 'B+');
  const [medicalNotes, setMedicalNotes] = useState(user?.medicalNotes || '');
  const [emergencyNote, setEmergencyNote] = useState(user?.emergencyNote || '');
  const [language, setLanguage] = useState(user?.language || 'en');
  const [saving, setSaving] = useState(false);

  // Distress Detection Settings State
  const initialDistress = user?.distressSettings || {
    keywordConfidenceThreshold: 65,
    audioAmplitudeThreshold: 60,
    motionSensitivity: 'balanced' as const,
    enableAutoEscalation: true,
    escalationDelaySeconds: 15,
  };

  const [keywordThreshold, setKeywordThreshold] = useState(initialDistress.keywordConfidenceThreshold);
  const [audioAmplitude, setAudioAmplitude] = useState(initialDistress.audioAmplitudeThreshold);
  const [motionSens, setMotionSens] = useState<'low' | 'balanced' | 'high'>(initialDistress.motionSensitivity);
  const [autoEscalate, setAutoEscalate] = useState(initialDistress.enableAutoEscalation);
  const [escalationDelay, setEscalationDelay] = useState(initialDistress.escalationDelaySeconds);
  const [savingDistress, setSavingDistress] = useState(false);
  const [distressSavedSuccess, setDistressSavedSuccess] = useState(false);

  // Interactive Live Calibration Simulator
  const [testPhrase, setTestPhrase] = useState('Bachao! Help me please!');
  const [testResult, setTestResult] = useState(() =>
    analyzeSpeechDistress('Bachao! Help me please!', initialDistress.keywordConfidenceThreshold)
  );

  const handleUpdateTestPhrase = (phrase: string, threshold = keywordThreshold) => {
    setTestPhrase(phrase);
    setTestResult(analyzeSpeechDistress(phrase, threshold));
  };

  const handleKeywordThresholdChange = (val: number) => {
    setKeywordThreshold(val);
    setTestResult(analyzeSpeechDistress(testPhrase, val));
  };

  const handleSaveDistressSettings = async () => {
    setSavingDistress(true);
    await updateDistressSettings({
      keywordConfidenceThreshold: keywordThreshold,
      audioAmplitudeThreshold: audioAmplitude,
      motionSensitivity: motionSens,
      enableAutoEscalation: autoEscalate,
      escalationDelaySeconds: escalationDelay,
    });
    setSavingDistress(false);
    setDistressSavedSuccess(true);
    setTimeout(() => setDistressSavedSuccess(false), 3000);
    showToast(`✓ Distress sensitivity settings saved (Keyword: ${keywordThreshold}%, Audio: ${audioAmplitude}%).`);
  };

  const handleResetDistressDefaults = () => {
    const defaults = {
      keywordConfidenceThreshold: 65,
      audioAmplitudeThreshold: 60,
      motionSensitivity: 'balanced' as const,
      enableAutoEscalation: true,
      escalationDelaySeconds: 15,
    };
    setKeywordThreshold(defaults.keywordConfidenceThreshold);
    setAudioAmplitude(defaults.audioAmplitudeThreshold);
    setMotionSens(defaults.motionSensitivity);
    setAutoEscalate(defaults.enableAutoEscalation);
    setEscalationDelay(defaults.escalationDelaySeconds);
    setTestResult(analyzeSpeechDistress(testPhrase, defaults.keywordConfidenceThreshold));
    showToast('Reset sensitivity values to balanced defaults. Click "Save Settings" to apply.');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      name,
      phone,
      bloodGroup,
      medicalNotes,
      emergencyNote,
      language,
    });
    setSaving(false);
    showToast('✓ Profile and safety medical notes updated successfully.');
  };

  const handleTogglePerm = async (key: 'location' | 'microphone' | 'notifications') => {
    if (!user) return;
    const current = user.permissions[key];
    await updatePermissions({ [key]: !current });
    showToast(`Permission for ${key} set to ${!current ? 'ENABLED' : 'DISABLED'}.`);
  };

  const handleResetStorage = () => {
    if (window.confirm('Reset all demo local storage data to factory defaults?')) {
      dbService.resetDemoData();
      localStorage.clear();
      showToast('Local demo database reset. Reloading...');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <User className="w-4 h-4 text-purple-700" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            My Profile & Device Guardian Settings
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your personal identifiers, emergency notes, language preferences, and device sensors.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <div className="w-16 h-16 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xl overflow-hidden border-2 border-purple-300">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name.charAt(0) || 'U'
            )}
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">{user?.name}</h3>
            <div className="text-xs text-slate-500">{user?.email}</div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full inline-block mt-1">
              Role: {user?.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Telephone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Application Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Medical Allergies / Health Notes (Emergency Responder Accessible)
          </label>
          <input
            type="text"
            value={medicalNotes}
            onChange={(e) => setMedicalNotes(e.target.value)}
            placeholder="e.g. Asthma inhaler in bag, allergic to penicillin, diabetes"
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Custom Emergency Dispatch Message
          </label>
          <textarea
            rows={2}
            value={emergencyNote}
            onChange={(e) => setEmergencyNote(e.target.value)}
            placeholder="Custom message sent automatically with your live tracking URL to SOS contacts..."
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-700/20 active:scale-95 transition-transform"
        >
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>

      {/* AI Distress Detection & Sensitivity Calibration Panel */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-sm">
                <Sliders className="w-4 h-4" />
              </div>
              <h3 className="font-black text-base text-slate-900">
                AI Distress Detection & Sensitivity Calibration
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Fine-tune acoustic keyword parsing, volume triggers, and motion thresholds to match your environment.
            </p>
          </div>
          <span className="self-start sm:self-auto text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-600" />
            Adaptive Guard Active
          </span>
        </div>

        {/* 1. Keyword Confidence Trigger Threshold */}
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-purple-700" />
              <div>
                <label className="text-xs font-bold text-slate-800">
                  Keyword Trigger Confidence Threshold
                </label>
                <p className="text-[11px] text-slate-500">
                  Minimum confidence score needed before prompting emergency verification
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-base font-black text-purple-700">
                {keywordThreshold}%
              </span>
              <span className="text-[10px] block text-slate-400 font-semibold">
                {keywordThreshold < 50 ? 'High Sensitivity' : keywordThreshold > 75 ? 'Low False-Alarm' : 'Balanced'}
              </span>
            </div>
          </div>

          {/* Slider */}
          <input
            type="range"
            min="30"
            max="90"
            step="5"
            value={keywordThreshold}
            onChange={(e) => handleKeywordThresholdChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>30% (Ultra sensitive, whisper)</span>
            <span>65% (Recommended)</span>
            <span>90% (Strict, loud only)</span>
          </div>

          {/* Quick Presets */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-600">Quick Presets:</span>
            <button
              type="button"
              onClick={() => handleKeywordThresholdChange(45)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                keywordThreshold === 45
                  ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
              }`}
            >
              Quiet Night Walk (45%)
            </button>
            <button
              type="button"
              onClick={() => handleKeywordThresholdChange(65)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                keywordThreshold === 65
                  ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
              }`}
            >
              Balanced Standard (65%)
            </button>
            <button
              type="button"
              onClick={() => handleKeywordThresholdChange(80)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                keywordThreshold === 80
                  ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
              }`}
            >
              Noisy Metro / Market (80%)
            </button>
          </div>
        </div>

        {/* 2. Audio Peak Amplitude Threshold */}
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-pink-600" />
              <div>
                <label className="text-xs font-bold text-slate-800">
                  Audio Peak Amplitude Threshold (Scream & Shouting Trigger)
                </label>
                <p className="text-[11px] text-slate-500">
                  Acoustic pressure peak level required to detect high-decibel screams
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-base font-black text-pink-600">
                {audioAmplitude}%
              </span>
              <span className="text-[10px] block text-slate-400 font-semibold">
                ~{Math.round(40 + (audioAmplitude / 100) * 55)} dB SPL
              </span>
            </div>
          </div>

          <input
            type="range"
            min="20"
            max="95"
            step="5"
            value={audioAmplitude}
            onChange={(e) => setAudioAmplitude(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-600"
          />

          {/* Visual volume level meter */}
          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden flex">
            <div className="bg-emerald-400 h-full w-[35%]" title="Normal Speech (20-40%)" />
            <div className="bg-amber-400 h-full w-[30%]" title="Elevated Shouting (40-65%)" />
            <div className="bg-red-500 h-full w-[35%]" title="Emergency Scream (65-95%)" />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>20% (Sensitive sound)</span>
            <span>60% (Default scream level)</span>
            <span>95% (Ear-piercing blast)</span>
          </div>
        </div>

        {/* 3. Motion / Kinetic Struggle Sensitivity */}
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            <div>
              <label className="text-xs font-bold text-slate-800">
                Kinetic Motion & Impact Sensitivity
              </label>
              <p className="text-[11px] text-slate-500">
                Accelerometer trigger threshold for scuffles, falls, or sudden violent shakes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setMotionSens('high')}
              className={`p-3 rounded-xl border text-left transition-all ${
                motionSens === 'high'
                  ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-600/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-900">High Sensitivity</span>
                {motionSens === 'high' && <Check className="w-3.5 h-3.5 text-purple-700" />}
              </div>
              <p className="text-[11px] text-slate-500">
                Triggers on sharp running, pocket shakes, or minor trips (~18 m/s²).
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMotionSens('balanced')}
              className={`p-3 rounded-xl border text-left transition-all ${
                motionSens === 'balanced'
                  ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-600/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-900">Balanced (Recommended)</span>
                {motionSens === 'balanced' && <Check className="w-3.5 h-3.5 text-purple-700" />}
              </div>
              <p className="text-[11px] text-slate-500">
                Triggers on aggressive scuffles, sudden falls, or violent snatching (~25 m/s²).
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMotionSens('low')}
              className={`p-3 rounded-xl border text-left transition-all ${
                motionSens === 'low'
                  ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-600/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-900">Low Sensitivity</span>
                {motionSens === 'low' && <Check className="w-3.5 h-3.5 text-purple-700" />}
              </div>
              <p className="text-[11px] text-slate-500">
                Requires hard impacts or vehicle sudden collision deceleration (~35 m/s²).
              </p>
            </button>
          </div>
        </div>

        {/* 4. Auto Escalation & Delay Config */}
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Automatic Emergency Escalation
              </h4>
              <p className="text-[11px] text-slate-500">
                Auto-dispatch live SOS if "Are You Safe?" verification is not answered
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAutoEscalate(!autoEscalate)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                autoEscalate
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {autoEscalate ? 'Auto-Dispatch Enabled' : 'Disabled'}
            </button>
          </div>

          {autoEscalate && (
            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700">
                Grace Period Before Automatic SOS Dispatch:
              </span>
              <div className="flex gap-2">
                {[10, 15, 30].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setEscalationDelay(sec)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      escalationDelay === sec
                        ? 'bg-purple-700 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {sec} seconds
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 5. Interactive Calibration Simulator */}
        <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-700" />
              <h4 className="text-xs font-black text-purple-950 uppercase tracking-wide">
                Interactive Calibration Test Simulator
              </h4>
            </div>
            <span className="text-[10px] text-purple-700 font-bold bg-white px-2 py-0.5 rounded-full border border-purple-200">
              Live Threshold: {keywordThreshold}%
            </span>
          </div>

          <p className="text-[11px] text-purple-900/80">
            Type or click sample speech to test how your configured threshold responds to natural speech phrases in real time:
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={testPhrase}
              onChange={(e) => handleUpdateTestPhrase(e.target.value)}
              placeholder="Type a test phrase (e.g. 'Help me', 'Bachao', 'Good morning')..."
              className="flex-1 px-3.5 py-2 bg-white border border-purple-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          {/* Quick Test Phrase Chips */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {[
              'Help me please, bachao!',
              'Someone is following me, leave me!',
              'Just arrived at office safely',
              'Please emergency call police',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleUpdateTestPhrase(sample)}
                className="px-2 py-0.5 rounded-md text-[10px] bg-white hover:bg-purple-100 text-purple-900 border border-purple-200 font-medium transition-colors"
              >
                "{sample}"
              </button>
            ))}
          </div>

          {/* Real-time calibration result */}
          {testResult && (
            <div className="mt-3 p-3 rounded-xl bg-white border border-purple-100 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">Calculated Confidence:</span>
                  <span className="text-xs font-black text-purple-700">{testResult.confidenceScore}%</span>
                </div>
                <div>
                  {testResult.isDistressDetected ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Trigger SOS Prompt
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Ignored / Safe
                    </span>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-slate-600 flex items-center gap-2">
                <span className="font-semibold text-slate-500">Keywords matched:</span>
                {testResult.matchedKeywords.length > 0 ? (
                  <div className="flex gap-1">
                    {testResult.matchedKeywords.map((kw) => (
                      <span key={kw} className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
                        {kw}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400 italic">None</span>
                )}
              </div>

              <p className="text-[11px] text-slate-500 italic">
                {testResult.reason}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleSaveDistressSettings}
            disabled={savingDistress}
            className="w-full sm:flex-1 py-2.5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-700/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            {distressSavedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Sensitivity Settings Saved!</span>
              </>
            ) : (
              <>
                <Sliders className="w-4 h-4" />
                <span>{savingDistress ? 'Saving...' : 'Save Distress Detection Settings'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDistressDefaults}
            className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Device Sensory Permissions Deck */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
        <h3 className="font-black text-sm text-slate-900">Device Sensor Permissions</h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">GPS Location Sharing</h4>
                <p className="text-[11px] text-slate-500">Continuous location updates during active SOS</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTogglePerm('location')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                user?.permissions.location
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {user?.permissions.location ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-100 text-pink-700 rounded-xl">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Hands-Free Microphone Distress</h4>
                <p className="text-[11px] text-slate-500">Local acoustic keyword parsing ("Bachao", "Help")</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTogglePerm('microphone')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                user?.permissions.microphone
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {user?.permissions.microphone ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Push Notifications</h4>
                <p className="text-[11px] text-slate-500">Emergency prompts and checkin expirations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTogglePerm('notifications')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                user?.permissions.notifications
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {user?.permissions.notifications ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Safety Actions & Data Maintenance */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-slate-900">Restart Onboarding Wizard</h4>
          <p className="text-xs text-slate-500">Review features, privacy guidelines, and initial setup steps.</p>
        </div>
        <button
          onClick={onOpenOnboarding}
          className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-bold border border-purple-200 transition-colors"
        >
          Launch Wizard
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-red-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-red-900">Reset Local Demonstration Database</h4>
          <p className="text-xs text-slate-500">Restores all contacts, sample incidents, and test alerts to default state.</p>
        </div>
        <button
          onClick={handleResetStorage}
          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold border border-red-200 transition-colors flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );
};
