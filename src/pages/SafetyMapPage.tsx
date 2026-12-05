import React, { useState, useEffect } from 'react';
import { useSafety } from '../context/SafetyContext';
import { dbService } from '../services/db';
import { SafetyMap } from '../components/maps/SafetyMap';
import { RiskZone, SafetyHotspot, IncidentReport } from '../types';
import {
  MapPin,
  Shield,
  AlertTriangle,
  Filter,
  RefreshCw,
  PhoneCall,
  ThumbsUp,
  Info,
  Layers,
} from 'lucide-react';

interface SafetyMapPageProps {
  onNavigate: (page: string) => void;
}

export const SafetyMapPage: React.FC<SafetyMapPageProps> = ({ onNavigate }) => {
  const { currentLocation, refreshLocation, isLocating, showToast } = useSafety();

  const [riskZones, setRiskZones] = useState<RiskZone[]>([]);
  const [hotspots, setHotspots] = useState<SafetyHotspot[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [filter, setFilter] = useState<'all' | 'high_risk' | 'safe_havens' | 'incidents'>('all');
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null);

  useEffect(() => {
    setRiskZones(dbService.getRiskZones());
    setHotspots(dbService.getSafetyHotspots());
    dbService.getIncidents().then(setIncidents);
  }, []);

  const handleUpvote = async (id: string) => {
    const upvotes = await dbService.upvoteIncident(id);
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, upvotes } : inc))
    );
    showToast('Report verified and upvoted!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-purple-700" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Interactive Safety Map</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time environmental risk zoning, verified safe havens, and community threat markers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={refreshLocation}
            disabled={isLocating}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 shadow-xs flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span>Locate Me</span>
          </button>

          <button
            onClick={() => onNavigate('incident-report')}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-700/20 flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>Report Dark/Unsafe Spot</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0 mr-1">
          <Filter className="w-3.5 h-3.5" /> Filters:
        </span>

        {[
          { id: 'all', label: 'All Layers' },
          { id: 'high_risk', label: '⚠️ High Risk Zones' },
          { id: 'safe_havens', label: '🛡️ Safe Havens & Police' },
          { id: 'incidents', label: '📍 Incident Reports' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === tab.id
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-purple-50 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mandatory Statistical Sample Data Notice */}
      <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl flex items-start gap-2.5 text-xs text-purple-900">
        <Info className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-semibold text-purple-950">Statistical Sample Disclosure:</strong> Risk zones and
          safety ratings displayed on this map are rule-based predictive projections derived from sample training data,
          lighting levels, and community contributions. They do not constitute official verified real-world danger guarantees.
        </div>
      </div>

      {/* Interactive Map Surface */}
      <SafetyMap
        currentLocation={currentLocation}
        riskZones={riskZones}
        hotspots={hotspots}
        incidents={incidents}
        selectedFilter={filter}
        onSelectIncident={setSelectedIncident}
        height="500px"
        zoom={14}
      />

      {/* Selected Incident Drawer / Details Card */}
      {selectedIncident && (
        <div className="p-5 rounded-3xl bg-white border-2 border-purple-300 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-100 text-red-800">
                {selectedIncident.category.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400">
                {new Date(selectedIncident.timestamp).toLocaleDateString()}
              </span>
            </div>
            <h3 className="font-bold text-base text-slate-900 mt-1">{selectedIncident.title}</h3>
            <p className="text-xs text-slate-600 mt-1">{selectedIncident.description}</p>
            <p className="text-xs text-purple-700 font-semibold mt-1.5">📍 {selectedIncident.locationName}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleUpvote(selectedIncident.id)}
              className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Verify / Upvote ({selectedIncident.upvotes})</span>
            </button>
            <button
              onClick={() => setSelectedIncident(null)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Risk Zone & Hotspot Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Identified Risk Zones List */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
          <h3 className="font-black text-slate-900 text-base mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Monitored Risk Sectors</span>
          </h3>

          <div className="space-y-3">
            {riskZones.map((zone) => {
              const isHigh = zone.riskLevel === 'high_risk';
              return (
                <div
                  key={zone.id}
                  className={`p-3.5 rounded-2xl border ${
                    isHigh ? 'bg-red-50/60 border-red-200' : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-slate-900">{zone.name}</h4>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        isHigh ? 'bg-red-200 text-red-900' : 'bg-amber-200 text-amber-900'
                      }`}
                    >
                      Score {zone.riskScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{zone.description}</p>
                  <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-3">
                    <span>Lighting: {zone.lightingRating}/5</span>
                    <span>Recent Reports: {zone.recentIncidentsCount}</span>
                    <span>Patrols: {zone.patrolFrequency}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Nearby Safe Havens Directory */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
          <h3 className="font-black text-slate-900 text-base mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-700" />
            <span>Verified 24/7 Safe Spaces & Booths</span>
          </h3>

          <div className="space-y-3">
            {hotspots.map((hs) => (
              <div
                key={hs.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                      {hs.type.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-semibold">● 24/7 Open</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 mt-1">{hs.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{hs.address}</p>
                </div>

                <a
                  href={`tel:${hs.phone}`}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 shadow-xs"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
