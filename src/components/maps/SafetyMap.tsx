import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { RiskZone, SafetyHotspot, IncidentReport, LocationCoordinate } from '../../types';
import { drawOfflineTile, tileToLatLonBounds } from '../../utils/offlineMapHelper';
import { Wifi, WifiOff, Download, Check, Shield } from 'lucide-react';

interface SafetyMapProps {
  currentLocation: LocationCoordinate;
  riskZones?: RiskZone[];
  hotspots?: SafetyHotspot[];
  incidents?: IncidentReport[];
  routeCoordinates?: Array<[number, number]>;
  selectedFilter?: 'all' | 'high_risk' | 'safe_havens' | 'incidents';
  onSelectIncident?: (incident: IncidentReport) => void;
  height?: string;
  zoom?: number;
}

export const SafetyMap: React.FC<SafetyMapProps> = ({
  currentLocation,
  riskZones = [],
  hotspots = [],
  incidents = [],
  routeCoordinates,
  selectedFilter = 'all',
  onSelectIncident,
  height = '420px',
  zoom = 14,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const offlineGridLayerRef = useRef<L.GridLayer | null>(null);

  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  const [isDeviceOnline, setIsDeviceOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isPrecached, setIsPrecached] = useState(false);
  const [cachedTileCount, setCachedTileCount] = useState(0);

  // Connectivity event listeners
  useEffect(() => {
    const handleOnline = () => setIsDeviceOnline(true);
    const handleOffline = () => setIsDeviceOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check existing cache count
    if (typeof caches !== 'undefined') {
      caches.open('safesakhi-tiles-v1').then((cache) => {
        cache.keys().then((keys) => {
          if (keys.length > 0) {
            setCachedTileCount(keys.length);
            setIsPrecached(true);
          }
        });
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isActuallyOffline = !isDeviceOnline || isOfflineSimulated;

  // Initialize Map Once
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [currentLocation.latitude, currentLocation.longitude],
      zoom: zoom,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // 1. Primary Online Tile Layer (Carto Voyager)
    const primaryTileLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap contributors, &copy; CARTO',
        maxZoom: 19,
      }
    );

    // Fallback: If any single raster tile fails to load (e.g. timeout / network dead spot),
    // immediately render an offline canvas grid tile on the failed tile element!
    primaryTileLayer.on('tileerror', (errorEvent: any) => {
      const tile = errorEvent.tile;
      const coords = errorEvent.coords;
      if (tile && coords) {
        const fallbackCanvas = document.createElement('canvas');
        drawOfflineTile(fallbackCanvas, coords, 256);
        tile.src = fallbackCanvas.toDataURL();
      }
    });

    // 2. Custom Offline Vector Canvas Grid Layer
    // Used when connectivity drops completely or offline mode is simulated
    const OfflineGridClass = (L.GridLayer as any).extend({
      createTile: function (coords: any, done: any) {
        const tile = document.createElement('canvas');
        drawOfflineTile(tile, coords, 256);
        setTimeout(() => done(null, tile), 10);
        return tile;
      },
    });

    const offlineGridLayer = new OfflineGridClass({
      attribution: 'SafeSakhi Offline Tactical Navigation Grid',
      maxZoom: 19,
    });

    primaryTileLayer.addTo(map);
    tileLayerRef.current = primaryTileLayer;
    offlineGridLayerRef.current = offlineGridLayer;

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []); // Run once on mount

  // Switch between online tiles and offline tactical grid layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    const primaryLayer = tileLayerRef.current;
    const offlineLayer = offlineGridLayerRef.current;
    if (!map || !primaryLayer || !offlineLayer) return;

    if (isActuallyOffline) {
      if (map.hasLayer(primaryLayer)) {
        map.removeLayer(primaryLayer);
      }
      if (!map.hasLayer(offlineLayer)) {
        offlineLayer.addTo(map);
      }
    } else {
      if (map.hasLayer(offlineLayer)) {
        map.removeLayer(offlineLayer);
      }
      if (!map.hasLayer(primaryLayer)) {
        primaryLayer.addTo(map);
      }
    }
  }, [isActuallyOffline]);

  // Pre-cache primary sector tiles into CacheStorage API
  const handlePrecacheArea = async () => {
    if (typeof caches === 'undefined') {
      alert('Browser Cache Storage not available.');
      return;
    }

    try {
      const cache = await caches.open('safesakhi-tiles-v1');
      // Approximate tile coordinates for Connaught Place / Central Sector at zoom 13, 14, 15
      const tileCoordsToCache = [
        { z: 14, x: 11706, y: 6831 },
        { z: 14, x: 11705, y: 6831 },
        { z: 14, x: 11707, y: 6831 },
        { z: 14, x: 11706, y: 6830 },
        { z: 14, x: 11706, y: 6832 },
        { z: 13, x: 5853, y: 3415 },
        { z: 15, x: 23412, y: 13662 },
      ];

      for (const t of tileCoordsToCache) {
        const url = `https://a.basemaps.cartocdn.com/rastertiles/voyager/${t.z}/${t.x}/${t.y}.png`;
        try {
          const res = await fetch(url, { mode: 'no-cors' });
          if (res) {
            await cache.put(url, res);
          }
        } catch (e) {
          // Continue if any fails
        }
      }

      setIsPrecached(true);
      setCachedTileCount((prev) => Math.max(prev, tileCoordsToCache.length));
    } catch (err) {
      console.warn('Precache notice:', err);
    }
  };

  // Update Layers (Markers, Risk Zones, Safe Havens, Route) when props change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. User Current Location Marker
    const userIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 bg-purple-500 rounded-full animate-ping opacity-75"></div>
          <div class="relative w-5 h-5 bg-purple-700 border-2 border-white rounded-full shadow-lg flex items-center justify-center">
            <div class="w-2 h-2 bg-white rounded-full"></div>
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const userMarker = L.marker([currentLocation.latitude, currentLocation.longitude], {
      icon: userIcon,
      zIndexOffset: 1000,
    }).addTo(layerGroup);

    userMarker.bindPopup(`
      <div class="p-2 text-slate-800">
        <p class="font-bold text-sm text-purple-900">📍 You Are Here</p>
        <p class="text-xs text-slate-500 font-mono mt-1">${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}</p>
        <div class="mt-2 text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-medium inline-block">
          ${isActuallyOffline ? 'Offline Mode GPS Locked' : 'Live GPS Accuracy ±' + (currentLocation.accuracy || 12) + 'm'}
        </div>
      </div>
    `);

    // 2. Risk Zones Circles
    if (selectedFilter === 'all' || selectedFilter === 'high_risk') {
      riskZones.forEach((zone) => {
        const isHigh = zone.riskLevel === 'high_risk';
        const isCaution = zone.riskLevel === 'caution';

        const color = isHigh ? '#EF4444' : isCaution ? '#F59E0B' : '#10B981';
        const fillColor = isHigh ? '#FEE2E2' : isCaution ? '#FEF3C7' : '#D1FAE5';

        const circle = L.circle([zone.latitude, zone.longitude], {
          radius: zone.radiusMeters,
          color: color,
          fillColor: fillColor,
          fillOpacity: 0.28,
          weight: 2,
          dashArray: isHigh ? '4, 4' : undefined,
        }).addTo(layerGroup);

        circle.bindPopup(`
          <div class="p-2 text-slate-800 max-w-xs">
            <div class="flex items-center gap-1.5 font-bold text-sm ${isHigh ? 'text-red-600' : isCaution ? 'text-amber-600' : 'text-emerald-600'}">
              <span>${isHigh ? '⚠️ High Risk Zone' : isCaution ? '⚡ Caution Zone' : '🛡️ Safe Zone'}</span>
              <span class="text-xs px-1.5 py-0.5 rounded bg-slate-100 font-mono">${zone.riskScore}/100</span>
            </div>
            <h4 class="font-semibold text-slate-900 mt-1">${zone.name}</h4>
            <p class="text-xs text-slate-600 mt-1">${zone.description}</p>
            <div class="mt-2 text-[11px] text-slate-500 border-t pt-1 space-y-0.5">
              <div>Lighting Score: ${zone.lightingRating}/5</div>
              <div>Police Patrols: <span class="capitalize font-medium">${zone.patrolFrequency}</span></div>
              <div>Recent Incidents: <strong>${zone.recentIncidentsCount}</strong></div>
            </div>
          </div>
        `);
      });
    }

    // 3. Safety Hotspots (Police, Booths, Hospitals, Pharmacies)
    if (selectedFilter === 'all' || selectedFilter === 'safe_havens') {
      hotspots.forEach((hs) => {
        let badgeColor = 'bg-blue-600';
        let iconSymbol = '👮';
        if (hs.type === 'hospital') {
          badgeColor = 'bg-rose-600';
          iconSymbol = '🏥';
        } else if (hs.type === 'women_booth') {
          badgeColor = 'bg-pink-600';
          iconSymbol = '🚺';
        } else if (hs.type === '24h_pharmacy') {
          badgeColor = 'bg-emerald-600';
          iconSymbol = '💊';
        }

        const hotspotIcon = L.divIcon({
          className: 'custom-hotspot-marker',
          html: `
            <div class="w-7 h-7 ${badgeColor} text-white rounded-full flex items-center justify-center shadow-md border-2 border-white text-xs hover:scale-110 transition-transform">
              ${iconSymbol}
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([hs.latitude, hs.longitude], { icon: hotspotIcon }).addTo(layerGroup);
        marker.bindPopup(`
          <div class="p-2 text-slate-800">
            <span class="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full inline-block mb-1">
              ${hs.type.replace('_', ' ')}
            </span>
            <h4 class="font-bold text-sm text-slate-900">${hs.name}</h4>
            <p class="text-xs text-slate-600 mt-1">${hs.address}</p>
            <div class="mt-2 flex items-center justify-between text-xs pt-1 border-t">
              <span class="text-emerald-700 font-medium">● 24/7 Open Safe Space</span>
              <a href="tel:${hs.phone}" class="font-bold text-purple-700 hover:underline">📞 ${hs.phone}</a>
            </div>
          </div>
        `);
      });
    }

    // 4. Incidents
    if (selectedFilter === 'all' || selectedFilter === 'incidents') {
      incidents.forEach((inc) => {
        const incIcon = L.divIcon({
          className: 'custom-incident-marker',
          html: `
            <div class="w-6 h-6 bg-red-600 text-white rounded-md rotate-45 flex items-center justify-center shadow-md border border-white">
              <span class="-rotate-45 text-[10px] font-black">!</span>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([inc.latitude, inc.longitude], { icon: incIcon }).addTo(layerGroup);
        marker.bindPopup(`
          <div class="p-2 text-slate-800 max-w-xs">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-red-100 text-red-800 rounded">
                ${inc.category.replace('_', ' ')}
              </span>
              <span class="text-[11px] text-slate-400">👍 ${inc.upvotes}</span>
            </div>
            <h4 class="font-bold text-sm text-slate-900 mt-1.5">${inc.title}</h4>
            <p class="text-xs text-slate-600 mt-1 line-clamp-3">${inc.description}</p>
            <p class="text-[11px] text-purple-600 mt-1.5 font-medium">📍 ${inc.locationName}</p>
          </div>
        `);

        if (onSelectIncident) {
          marker.on('click', () => onSelectIncident(inc));
        }
      });
    }

    // 5. Route Polyline
    if (routeCoordinates && routeCoordinates.length > 1) {
      const polyline = L.polyline(routeCoordinates, {
        color: '#8B5CF6',
        weight: 6,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(layerGroup);

      map.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    }
  }, [
    currentLocation,
    riskZones,
    hotspots,
    incidents,
    routeCoordinates,
    selectedFilter,
    onSelectIncident,
    isActuallyOffline,
  ]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-purple-100 shadow-sm">
      {/* Top Map Status & Offline Controls Bar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Legend and Mode Status */}
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-purple-100 text-xs shadow-sm flex items-center gap-3 pointer-events-auto">
          <span className="flex items-center gap-1 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-700 inline-block"></span> You
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> High Risk
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span> Safe Haven
          </span>

          <span className="hidden sm:inline-block h-3 w-px bg-slate-200"></span>

          {/* Online/Offline Status Indicator */}
          <div
            className={`flex items-center gap-1.5 font-bold text-[11px] px-2 py-0.5 rounded-md ${
              isActuallyOffline
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}
          >
            {isActuallyOffline ? (
              <>
                <WifiOff className="w-3 h-3 text-amber-700" />
                <span>Offline Tactical Grid Active</span>
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3 text-emerald-600" />
                <span>Live Map Connected</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Offline Testing & Pre-caching Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={handlePrecacheArea}
            title="Pre-cache map tiles into device memory for offline use"
            className="bg-white/95 backdrop-blur-md hover:bg-white text-purple-900 px-2.5 py-1.5 rounded-xl border border-purple-200 text-xs font-bold shadow-sm flex items-center gap-1 active:scale-95 transition-transform"
          >
            {isPrecached ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Download className="w-3.5 h-3.5 text-purple-600" />
            )}
            <span>{isPrecached ? 'Tiles Cached' : 'Pre-Cache Area'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsOfflineSimulated((prev) => !prev)}
            title="Toggle offline simulation to test map navigation in low-connectivity zones"
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all ${
              isOfflineSimulated
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-white/95 backdrop-blur-md text-slate-700 hover:text-slate-900 border-slate-200'
            }`}
          >
            {isOfflineSimulated ? (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>Resume Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-slate-400" />
                <span>Simulate Dead Zone</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Leaflet Container */}
      <div ref={mapContainerRef} style={{ height }} className="w-full z-0" />
    </div>
  );
};
