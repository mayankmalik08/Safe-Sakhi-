/**
 * Offline Map & Tile Fallback Utilities for SafeSakhi
 * Provides tile coordinate conversion, CacheStorage caching, and offline canvas tile rendering.
 */

export interface TileCoords {
  x: number;
  y: number;
  z: number;
}

/**
 * Converts tile coordinates (x, y, z) to approximate latitude and longitude bounds.
 */
export function tileToLatLonBounds(x: number, y: number, z: number): {
  north: number;
  south: number;
  east: number;
  west: number;
} {
  const n = Math.pow(2, z);
  const lonDeg1 = (x / n) * 360 - 180;
  const lonDeg2 = ((x + 1) / n) * 360 - 180;

  const latRad1 = Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n)));
  const latRad2 = Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 1)) / n)));

  const latDeg1 = (latRad1 * 180) / Math.PI;
  const latDeg2 = (latRad2 * 180) / Math.PI;

  return {
    north: Math.max(latDeg1, latDeg2),
    south: Math.min(latDeg1, latDeg2),
    east: Math.max(lonDeg1, lonDeg2),
    west: Math.min(lonDeg1, lonDeg2),
  };
}

/**
 * Generates an offline fallback vector-grid canvas tile when raster tiles fail to load.
 */
export function drawOfflineTile(
  canvas: HTMLCanvasElement,
  coords: TileCoords,
  tileSize = 256
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = tileSize;
  canvas.height = tileSize;

  // 1. Soft neutral background
  ctx.fillStyle = '#F8FAFC'; // slate-50
  ctx.fillRect(0, 0, tileSize, tileSize);

  // 2. Subtle grid lines (tactical offline street grid)
  ctx.strokeStyle = '#E2E8F0'; // slate-200
  ctx.lineWidth = 1;

  const gridStep = tileSize / 4;
  for (let i = 0; i <= tileSize; i += gridStep) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, tileSize);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(tileSize, i);
    ctx.stroke();
  }

  // 3. Subtle road corridor simulation across center
  ctx.strokeStyle = '#CBD5E1'; // slate-300
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, tileSize / 2);
  ctx.lineTo(tileSize, tileSize / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(tileSize / 2, 0);
  ctx.lineTo(tileSize / 2, tileSize);
  ctx.stroke();

  // 4. Coordinates & Offline indicator watermark
  ctx.fillStyle = '#94A3B8'; // slate-400
  ctx.font = '10px monospace';
  const bounds = tileToLatLonBounds(coords.x, coords.y, coords.z);
  const centerLat = ((bounds.north + bounds.south) / 2).toFixed(3);
  const centerLon = ((bounds.east + bounds.west) / 2).toFixed(3);

  ctx.fillText(`Z${coords.z} ${centerLat}°N`, 8, 16);
  ctx.fillText(`${centerLon}°E`, 8, 28);

  // 5. Watermark indicator
  ctx.fillStyle = 'rgba(126, 34, 206, 0.15)'; // purple-700
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFLINE CACHED MAP', tileSize / 2, tileSize - 10);
  ctx.textAlign = 'left';
}

/**
 * Evaluates whether an image URL can be loaded from cache or network.
 */
export async function getTileWithCacheFallback(
  url: string,
  cacheName = 'safesakhi-tiles-cache'
): Promise<string | null> {
  if (typeof caches === 'undefined') return url;

  try {
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(url);
    if (cachedResponse) {
      const blob = await cachedResponse.blob();
      return URL.createObjectURL(blob);
    }

    // Try fetching and storing in cache
    const response = await fetch(url, { mode: 'cors' });
    if (response.ok) {
      cache.put(url, response.clone());
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
  } catch (err) {
    // Offline or network error
    return null;
  }
  return null;
}
