import test from 'node:test';
import assert from 'node:assert/strict';
import { tileToLatLonBounds } from './offlineMapHelper';

test('tileToLatLonBounds correctly converts coordinates for Zoom level 14', () => {
  // Tile for Connaught Place area in New Delhi
  // lat ~ 28.6289, lon ~ 77.2185 at zoom 14:
  // x = Math.floor((77.2185 + 180) / 360 * Math.pow(2, 14)) = 11706
  // y = Math.floor((1 - Math.log(Math.tan(28.6289 * Math.PI / 180) + 1 / Math.cos(28.6289 * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, 14)) = 6940
  const bounds = tileToLatLonBounds(11706, 6831, 14);

  assert.ok(bounds.north > bounds.south, 'North latitude must be greater than South latitude');
  assert.ok(bounds.east > bounds.west, 'East longitude must be greater than West longitude');
  assert.ok(bounds.north >= 28.5 && bounds.south <= 28.7, 'Should cover Delhi latitude span');
  assert.ok(bounds.east >= 77.1 && bounds.west <= 77.3, 'Should cover Delhi longitude span');
});

test('tileToLatLonBounds handles prime meridian / equator at Zoom 0', () => {
  const bounds = tileToLatLonBounds(0, 0, 0);
  assert.equal(bounds.west, -180);
  assert.equal(bounds.east, 180);
  assert.ok(Math.abs(bounds.north - 85.05) < 1.0);
  assert.ok(Math.abs(bounds.south - (-85.05)) < 1.0);
});
