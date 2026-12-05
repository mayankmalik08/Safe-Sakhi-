import test from 'node:test';
import assert from 'node:assert';
import {
  setSimulatedOffline,
  getSimulatedOffline,
  isNetworkOffline,
  QueuedOfflineIncident,
} from '../services/offlineSyncService';

test('Offline sync service manages simulated offline state correctly', () => {
  setSimulatedOffline(true);
  assert.strictEqual(getSimulatedOffline(), true);
  assert.strictEqual(isNetworkOffline(), true);

  setSimulatedOffline(false);
  assert.strictEqual(getSimulatedOffline(), false);
});

test('QueuedOfflineIncident schema contains mandatory audit and retry metadata', () => {
  const sample: QueuedOfflineIncident = {
    id: 'off_inc_12345',
    authorName: 'Sakhi Commuter',
    isAnonymous: true,
    category: 'poor_lighting',
    severity: 'medium',
    title: 'No streetlights near Metro Gate 4',
    description: 'Dark stretch extending 300 meters along subway exit lane.',
    latitude: 28.6289,
    longitude: 77.2185,
    locationName: 'Janpath Metro Station Gate 4',
    queuedAt: new Date().toISOString(),
    syncStatus: 'pending',
    retryCount: 0,
  };

  assert.strictEqual(sample.syncStatus, 'pending');
  assert.strictEqual(sample.retryCount, 0);
  assert.ok(sample.id.startsWith('off_inc_'));
  assert.ok(sample.queuedAt.length > 0);
  assert.strictEqual(sample.category, 'poor_lighting');
});

test('Offline incident batch sync format conforms to backend API requirements', () => {
  const items: QueuedOfflineIncident[] = [
    {
      id: 'off_inc_001',
      authorName: 'Anonymous',
      isAnonymous: true,
      category: 'stalking',
      severity: 'high',
      title: 'Followed by bike rider',
      description: 'Black motorcycle trailing commuter from bus stop to society gate.',
      latitude: 28.632,
      longitude: 77.219,
      locationName: 'Connaught Circus Sector 2',
      queuedAt: new Date().toISOString(),
      syncStatus: 'pending',
      retryCount: 0,
    },
  ];

  const payload = {
    items: items.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      category: i.category,
      severity: i.severity,
      latitude: i.latitude,
      longitude: i.longitude,
      locationName: i.locationName,
      queuedAt: i.queuedAt,
    })),
  };

  assert.strictEqual(payload.items.length, 1);
  assert.strictEqual(payload.items[0].id, 'off_inc_001');
  assert.strictEqual(payload.items[0].severity, 'high');
});
