import React, { useState } from 'react';
import { useSafety } from '../context/SafetyContext';
import { SafetyMap } from '../components/maps/SafetyMap';
import { evaluateRouteSafety, RouteParams } from '../utils/routeScorer';
import { SafeRouteSuggestion } from '../types';
import {
  Route,
  Navigation as NavIcon,
  Shield,
  Clock,
  Sun,
  Users,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MapPin,
  Play,
} from 'lucide-react';

interface SafeRoutePageProps {
  onNavigate: (page: string) => void;
}

export const SafeRoutePage: React.FC<SafeRoutePageProps> = ({ onNavigate }) => {
  const { currentLocation, startSafetyCheckin, showToast } = useSafety();

  const [origin, setOrigin] = useState('Current GPS Location (Connaught Place)');
  const [destination, setDestination] = useState('South Extension Metro Gate 2');

  // Candidate routes calculated by scoring engine
  const candidateRoutesRaw: RouteParams[] = [
    {
      id: 'rt_safest',
      title: 'Shield Path (Via Barakhamba & Janpath Corridor)',
      distanceKm: 2.8,
      estimatedMinutes: 22,
      lightingScore: 94,
      crowdDensityScore: 88,
      policeStationNearby: true,
      incidentCountOnRoute: 0,
      pathCoordinates: [
        [28.6289, 77.2185],
        [28.6270, 77.2195],
        [28.6235, 77.2205],
        [28.6180, 77.2190],
        [28.6120, 77.2150],
      ],
      summary: 'Main thoroughfare with high-intensity LED streetlights, 24/7 CCTV, and active police patrol booth.',
    },
    {
      id: 'rt_balanced',
      title: 'Metro Arterial Corridor (Via Tolstoy Marg)',
      distanceKm: 2.3,
      estimatedMinutes: 18,
      lightingScore: 78,
      crowdDensityScore: 75,
      policeStationNearby: true,
      incidentCountOnRoute: 1,
      pathCoordinates: [
        [28.6289, 77.2185],
        [28.6250, 77.2220],
        [28.6200, 77.2210],
        [28.6140, 77.2180],
        [28.6120, 77.2150],
      ],
      summary: 'Moderate footfall with continuous commercial storefronts and transit kiosks.',
    },
    {
      id: 'rt_shortcut',
      title: 'Back Alley Cut (Shortest Distance)',
      distanceKm: 1.7,
      estimatedMinutes: 14,
      lightingScore: 25,
      crowdDensityScore: 15,
      policeStationNearby: false,
      incidentCountOnRoute: 4,
      pathCoordinates: [
        [28.6289, 77.2185],
        [28.6220, 77.2140],
        [28.6170, 77.2120],
        [28.6120, 77.2150],
      ],
      summary: 'Shortest path, but traverses dark industrial underpass with 4 reported harassment incidents.',
    },
  ];

  const evaluatedRoutes: SafeRouteSuggestion[] = candidateRoutesRaw.map(evaluateRouteSafety);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('rt_safest');

  const activeRoute = evaluatedRoutes.find((r) => r.id === selectedRouteId) || evaluatedRoutes[0];

  const handleStartNavigation = async () => {
    // Automatically link navigation with Safety Check-in Timer!
    await startSafetyCheckin(destination, activeRoute.estimatedMinutes, `Navigating via ${activeRoute.title}`);
    showToast(`✓ Safe navigation armed! GPS check-in timer active for ${activeRoute.estimatedMinutes} mins.`);
    onNavigate('checkin');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Route className="w-4 h-4 text-purple-700" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Safe Route Finder</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            AI routing engine that grades paths by illumination, crowd density, and police presence rather than speed alone.
          </p>
        </div>

        <button
          onClick={handleStartNavigation}
          className="px-5 py-2.5 bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/25 flex items-center gap-2 active:scale-95 transition-transform"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Start Safe Navigation ({activeRoute.estimatedMinutes}m)</span>
        </button>
      </div>

      {/* Origin & Destination Bar */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Current Origin (GPS)
          </label>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-50/60 border border-purple-100 text-xs font-semibold text-purple-900">
            <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Target Destination
          </label>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900">
            <NavIcon className="w-4 h-4 text-pink-600 shrink-0" />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-transparent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Route Options vs Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Route Alternatives Selection List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Compared Route Alternatives ({evaluatedRoutes.length})
          </div>

          {evaluatedRoutes.map((route) => {
            const isSelected = route.id === selectedRouteId;
            const isSafe = route.riskLevel === 'safe';
            const isHighRisk = route.riskLevel === 'high_risk';

            return (
              <div
                key={route.id}
                onClick={() => setSelectedRouteId(route.id)}
                className={`p-4 rounded-3xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-white border-purple-600 ring-2 ring-purple-600/20 shadow-md'
                    : 'bg-white/80 border-slate-200 hover:border-purple-300 hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      {route.id === 'rt_safest' && (
                        <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-purple-600" /> AI Recommended
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          isSafe
                            ? 'bg-emerald-100 text-emerald-800'
                            : isHighRisk
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {route.riskLevel.replace('_', ' ')}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 mt-1.5">{route.title}</h3>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-black text-slate-900">{route.safetyScore}</div>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase">Safety Score</div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-2">{route.summary}</p>

                {/* Metrics Breakdown */}
                <div className="mt-3 grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{route.estimatedMinutes} min ({route.distanceKm} km)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>{route.lightingScore}% Lighting</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-purple-500" />
                    <span>{route.crowdDensityScore}% Crowd</span>
                  </div>
                </div>

                {/* Highlights */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {route.highlights.map((h, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-medium"
                    >
                      ✓ {h}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Map Visualization & Step-by-Step Guidance */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-4 border border-purple-100 shadow-sm">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="text-xs font-bold text-slate-800">Route Geometry Preview</div>
              <span className="text-[11px] text-purple-700 font-semibold">
                ● Live GPS Tracking Synchronized
              </span>
            </div>

            <SafetyMap
              currentLocation={currentLocation}
              routeCoordinates={activeRoute.pathCoordinates}
              height="380px"
              zoom={14}
            />
          </div>

          {/* Turn-by-turn preview */}
          <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <NavIcon className="w-4 h-4 text-purple-700" />
              <span>Step-by-Step Safe Corridor Guide</span>
            </h4>

            <div className="space-y-2 text-xs text-slate-700">
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-purple-50/50">
                <span className="w-5 h-5 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  1
                </span>
                <span>Head north on Outer Circle along lighted sidewalk toward Rajiv Chowk Gate 2 (Pink Booth active).</span>
              </div>
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-purple-50/50">
                <span className="w-5 h-5 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  2
                </span>
                <span>Turn right onto Barakhamba Road; maintain walk along the open metro promenade. Continuous CCTV coverage.</span>
              </div>
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-purple-50/50">
                <span className="w-5 h-5 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  3
                </span>
                <span>Arrive at South Extension destination. Journey auto-confirms safe check-in.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
