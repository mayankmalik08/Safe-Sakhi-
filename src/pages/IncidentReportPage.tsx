import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { useSync } from '../context/SyncContext';
import { IncidentCategory, IncidentSeverity } from '../types';
import {
  AlertTriangle,
  MapPin,
  Clock,
  Shield,
  Upload,
  CheckCircle2,
  Lock,
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  Trash2,
  Check,
  CloudLightning,
  Layers,
} from 'lucide-react';

interface IncidentReportPageProps {
  onNavigate: (page: string) => void;
}

export const IncidentReportPage: React.FC<IncidentReportPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { currentLocation, showToast } = useSafety();
  const {
    isOnline,
    isRealOnline,
    isSimulatedOffline,
    setSimulatedOffline,
    pendingCount,
    queuedIncidents,
    isSyncing,
    triggerManualSync,
    submitReport,
    deleteQueuedReport,
    clearSynced,
  } = useSync();

  const [category, setCategory] = useState<IncidentCategory>('harassment');
  const [severity, setSeverity] = useState<IncidentSeverity>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('Near Connaught Circle Outer Market');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [evidenceName, setEvidenceName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please provide a title and detailed description.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitReport({
        userId: user?.id,
        authorName: isAnonymous ? 'Anonymous Community Member' : user?.name || 'Verified Sakhi',
        isAnonymous,
        category,
        severity,
        title,
        description,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        locationName,
        evidenceUrl: evidenceName ? `https://storage.safesakhi.org/evidence/${evidenceName}` : undefined,
      });

      // Clear form inputs
      setTitle('');
      setDescription('');
      setEvidenceName(null);

      if (!result.isOffline) {
        // Online submission direct redirect option
        setTimeout(() => {
          onNavigate('community');
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to process incident report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateEvidenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setEvidenceName(e.target.files[0].name);
      showToast(`Attached evidence: ${e.target.files[0].name}`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Page Title & Tagline */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-700" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Report a Safety Concern</h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Submit neighborhood threat reports with offline IndexedDB fallback and automatic background synchronization.
        </p>
      </div>

      {/* Connectivity & Offline Background Sync Status Deck */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border transition-all ${
          isOnline
            ? 'bg-white border-purple-100 shadow-sm'
            : 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/20 shadow-md'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-2xl flex items-center justify-center text-white ${
                isOnline ? 'bg-emerald-600' : 'bg-amber-600 animate-pulse'
              }`}
            >
              {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900">
                  {isOnline ? 'Online Mode • Live Radar Upload' : 'Offline Mode • Local IndexedDB Active'}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isOnline
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {isOnline ? 'Connected' : 'Dead Zone / Cached'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isOnline
                  ? 'Reports broadcast immediately to live community feed & backend registry.'
                  : 'Captured reports are saved locally to IndexedDB and uploaded via Service Worker once online.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Toggle simulated offline mode */}
            <button
              type="button"
              onClick={() => setSimulatedOffline(!isSimulatedOffline)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isSimulatedOffline
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {isSimulatedOffline ? (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Restore Online (Auto-Upload)</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Simulate Dead Zone / Offline</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pending Sync notice badge */}
        {pendingCount > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-amber-600" />
              <span>{pendingCount} offline report(s) waiting for network restoration</span>
            </span>
            {isOnline && (
              <button
                type="button"
                onClick={triggerManualSync}
                disabled={isSyncing}
                className="px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 transition-transform active:scale-95"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Uploading...' : 'Upload Now'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Report Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-md space-y-5">
        {/* Category Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Select Incident Category</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'harassment', label: 'Catcalling / Harassment' },
              { id: 'stalking', label: 'Stalking / Following' },
              { id: 'poor_lighting', label: 'Dark Spot / No Lights' },
              { id: 'unsafe_location', label: 'Unsafe Public Spot' },
              { id: 'transport_concern', label: 'Auto / Cab Misconduct' },
              { id: 'online_abuse', label: 'Online Cyber Threat' },
              { id: 'suspicious_activity', label: 'Suspicious Loitering' },
              { id: 'other', label: 'Other Concern' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as any)}
                className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                  category === cat.id
                    ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Severity Level</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'low', label: 'Low', color: 'bg-blue-50 text-blue-700 border-blue-200' },
              { id: 'medium', label: 'Medium', color: 'bg-amber-50 text-amber-700 border-amber-200' },
              { id: 'high', label: 'High', color: 'bg-rose-50 text-rose-700 border-rose-200' },
              { id: 'critical', label: 'Critical Threat', color: 'bg-red-50 text-red-700 border-red-200' },
            ].map((sev) => (
              <button
                key={sev.id}
                type="button"
                onClick={() => setSeverity(sev.id as any)}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  severity === sev.id
                    ? 'ring-2 ring-purple-600 bg-purple-700 text-white border-purple-700'
                    : `${sev.color} hover:opacity-90`
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Brief Summary / Headline</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Broken streetlamp near subway exit with frequent catcalling"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
            required
          />
        </div>

        {/* Detailed Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Incident Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what occurred, any perpetrator descriptions, specific times of day, vehicle license patterns if visible..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
            required
          />
        </div>

        {/* Location Coordinates & Landmark Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Landmark / Street Address</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-purple-600 absolute left-3 top-3" />
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. Rajiv Chowk Gate 4 Stairs"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">GPS Coordinates (Auto-Captured)</label>
            <div className="p-2 bg-slate-100 rounded-xl border border-slate-200 font-mono text-xs text-slate-700 flex items-center justify-between">
              <span>{currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}</span>
              <span className="text-[10px] text-emerald-700 font-bold">● High Accuracy</span>
            </div>
          </div>
        </div>

        {/* Optional Evidence File Upload */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Optional Evidence (Photo / Screenshot / Audio snippet)
          </label>
          <div className="relative border-2 border-dashed border-purple-200 rounded-2xl p-4 text-center hover:bg-purple-50/50 transition-colors">
            <Upload className="w-6 h-6 text-purple-600 mx-auto mb-1" />
            <div className="text-xs font-medium text-slate-600">
              {evidenceName ? `Attached: ${evidenceName}` : 'Click to attach photo or audio recording'}
            </div>
            <input
              type="file"
              onChange={handleSimulateEvidenceUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        </div>

        {/* Anonymous Toggle */}
        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer p-3 rounded-2xl bg-purple-50 border border-purple-100">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-purple-700 rounded border-slate-300 focus:ring-purple-600"
            />
            <div>
              <span className="text-xs font-bold text-purple-950 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-purple-700" />
                Submit Anonymously (Recommended)
              </span>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Your personal identity, phone number, and account ID will be strictly omitted from public community map feeds.
              </p>
            </div>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white rounded-xl font-bold text-sm shadow-md shadow-purple-600/25 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {submitting
              ? 'Saving Report...'
              : isOnline
              ? 'Broadcast Report to Community Safety Radar'
              : 'Save Locally in IndexedDB (Auto-Upload When Online)'}
          </span>
        </button>
      </form>

      {/* IndexedDB Offline Storage & Background Sync Manager Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Database className="w-4 h-4 text-purple-700" />
            </div>
            <div>
              <h3 className="font-black text-sm text-slate-900">
                IndexedDB Local Incident Queue & Service Worker Sync
              </h3>
              <p className="text-[11px] text-slate-500">
                Persistent on-device storage for reports captured during network disconnects.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {queuedIncidents.some((i) => i.syncStatus === 'synced') && (
              <button
                type="button"
                onClick={clearSynced}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 text-[11px] font-bold rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Clear Synced
              </button>
            )}
            <button
              type="button"
              onClick={triggerManualSync}
              disabled={isSyncing || !isOnline || pendingCount === 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isOnline && pendingCount > 0
                  ? 'bg-purple-700 text-white hover:bg-purple-800 shadow-xs active:scale-95'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Upload Offline Queue'}</span>
            </button>
          </div>
        </div>

        {/* Queued Reports List */}
        <div className="space-y-2.5">
          {queuedIncidents.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-900">{item.title}</span>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-purple-100 text-purple-800">
                    {item.category.replace('_', ' ')}
                  </span>
                  {item.syncStatus === 'pending' && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" /> Waiting for network
                    </span>
                  )}
                  {item.syncStatus === 'syncing' && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                      <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Uploading to server...
                    </span>
                  )}
                  {item.syncStatus === 'synced' && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <Check className="w-2.5 h-2.5" /> Uploaded & Published
                    </span>
                  )}
                  {item.syncStatus === 'failed' && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                      <AlertTriangle className="w-2.5 h-2.5" /> Retrying on reconnect
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-purple-600" />
                    {item.locationName} ({item.latitude.toFixed(3)}, {item.longitude.toFixed(3)})
                  </span>
                  <span>• Queued: {new Date(item.queuedAt).toLocaleTimeString()}</span>
                  {item.syncedAt && (
                    <span className="text-emerald-700 font-semibold">
                      • Synced: {new Date(item.syncedAt).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => deleteQueuedReport(item.id)}
                  title="Remove from local queue"
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {queuedIncidents.length === 0 && (
            <div className="p-6 text-center rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-xs text-slate-500">
              <Database className="w-6 h-6 text-slate-400 mx-auto mb-1.5 opacity-60" />
              <p className="font-medium text-slate-700">IndexedDB incident queue is currently empty.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Reports created when network is unavailable will appear here and upload automatically once reconnected.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
