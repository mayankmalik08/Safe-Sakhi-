import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { useSafety } from '../context/SafetyContext';
import { IncidentReport } from '../types';
import {
  HeartHandshake,
  Shield,
  ThumbsUp,
  MapPin,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  Database,
  CloudUpload,
  RefreshCw,
} from 'lucide-react';
import { useSync } from '../context/SyncContext';

interface CommunitySafetyPageProps {
  onNavigate: (page: string) => void;
}

export const CommunitySafetyPage: React.FC<CommunitySafetyPageProps> = ({ onNavigate }) => {
  const { showToast } = useSafety();
  const { isOnline, pendingCount, isSyncing, triggerManualSync } = useSync();
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadIncidents = async () => {
    const list = await dbService.getIncidents();
    setIncidents(list);
  };

  useEffect(() => {
    loadIncidents();

    const handleSyncComplete = () => {
      loadIncidents();
    };

    window.addEventListener('safesakhi-sync-complete', handleSyncComplete);
    return () => window.removeEventListener('safesakhi-sync-complete', handleSyncComplete);
  }, []);

  const handleUpvote = async (id: string) => {
    const newCount = await dbService.upvoteIncident(id);
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, upvotes: newCount } : i))
    );
    showToast('✓ Verified report! Upvoted to elevate community threat awareness.');
  };

  const filtered = incidents.filter((item) => {
    const matchesCat = filterCategory === 'all' || item.category === filterCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <HeartHandshake className="w-4 h-4 text-indigo-700" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Community Safety Radar</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Crowdsourced, privacy-protected incident alerts and community safety advisories.
          </p>
        </div>

        <button
          onClick={() => onNavigate('incident-report')}
          className="px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-700/20 flex items-center gap-1.5 active:scale-95 transition-transform"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
          <span>Post Safety Advisory</span>
        </button>
      </div>

      {/* Offline Sync Banner if reports are pending */}
      {pendingCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-600 text-white">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-950">
                {pendingCount} Locally-Captured Incident Report(s) Waiting to Sync
              </h4>
              <p className="text-[11px] text-amber-800">
                {isOnline
                  ? 'Network is active. Click upload or wait for Service Worker auto-sync.'
                  : 'Currently in dead zone/offline. Reports are preserved in device IndexedDB.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('incident-report')}
              className="px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition-colors"
            >
              View Queue
            </button>
            {isOnline && (
              <button
                onClick={triggerManualSync}
                disabled={isSyncing}
                className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Upload Now'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Safety Advisories Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-800 to-indigo-900 text-white shadow-md">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-200 mb-1">
            <Shield className="w-3.5 h-3.5" /> Commuter Advisory #309
          </div>
          <h4 className="font-bold text-sm">Enhanced Women Police Patrol at Rajiv Chowk & Central Sector</h4>
          <p className="text-xs text-purple-200 mt-1 leading-relaxed">
            Delhi Police Pink Booth active between 18:00 and 02:00. Free emergency escort available on dialing 1091.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-800 to-rose-900 text-white shadow-md">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-200 mb-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Dark Stretch Warning
          </div>
          <h4 className="font-bold text-sm">Subway Underpass Lighting Outage</h4>
          <p className="text-xs text-pink-200 mt-1 leading-relaxed">
            Civic agency notified regarding 4 dark fixtures on Old Mill Underpass. Commuters advised to use Janpath sidewalk.
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident titles, landmarks, areas..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
        >
          <option value="all">All Categories</option>
          <option value="harassment">Harassment</option>
          <option value="stalking">Stalking</option>
          <option value="poor_lighting">Poor Lighting</option>
          <option value="unsafe_location">Unsafe Location</option>
          <option value="transport_concern">Transport Concern</option>
        </select>
      </div>

      {/* Incident Reports Feed */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                    {item.category.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      item.severity === 'critical' || item.severity === 'high'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.severity} severity
                  </span>
                  {item.isAnonymous && (
                    <span className="text-[10px] text-slate-500 flex items-center gap-0.5 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                      <Lock className="w-2.5 h-2.5" /> Anonymous
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-base text-slate-900 mt-2">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.description}</p>
              </div>

              <button
                onClick={() => handleUpvote(item.id)}
                className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors active:scale-95"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Verify ({item.upvotes})</span>
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1 font-semibold text-purple-700">
                <MapPin className="w-3.5 h-3.5" /> {item.locationName}
              </span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {new Date(item.timestamp).toLocaleString()}
                </span>
                <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Community Validated
                </span>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="p-8 text-center bg-white rounded-3xl border border-purple-100 text-slate-500">
            No incident reports matching your filter criteria.
          </div>
        )}
      </div>
    </div>
  );
};
