import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRiskScore } from './riskEngine';
import { analyzeSpeechDistress, evaluateMotionDistress } from './distressDetection';
import { evaluateRouteSafety } from './routeScorer';

test('calculateRiskScore returns higher risk at night with incidents', () => {
  const daytimeSafe = calculateRiskScore({
    hourOfDay: 14,
    recentIncidentsCount: 0,
    lightingScore: 90,
    crowdDensityScore: 85,
    hasPoliceProximity: true,
  });

  const nightUnsafe = calculateRiskScore({
    hourOfDay: 23,
    recentIncidentsCount: 4,
    lightingScore: 20,
    crowdDensityScore: 10,
    hasPoliceProximity: false,
    isReportedDangerZone: true,
  });

  assert.ok(daytimeSafe.score < nightUnsafe.score, 'Daytime score should be lower risk than night');
  assert.equal(daytimeSafe.level, 'safe');
  assert.equal(nightUnsafe.level, 'high_risk');
  assert.ok(nightUnsafe.recommendations.length > 0);
});

test('analyzeSpeechDistress identifies hindi and english distress words and direct SafeSakhi SOS trigger', () => {
  const resultDirect = analyzeSpeechDistress('SafeSakhi SOS! I need assistance immediately');
  assert.equal(resultDirect.isDistressDetected, true);
  assert.equal(resultDirect.isDirectSOSTrigger, true);
  assert.ok(resultDirect.matchedKeywords.includes('safesakhi sos') || resultDirect.matchedKeywords.includes('sos'));
  assert.ok(resultDirect.confidenceScore >= 88);

  const resultHindi = analyzeSpeechDistress('Arrey koi bachao yahan');
  assert.equal(resultHindi.isDistressDetected, true);
  assert.ok(resultHindi.matchedKeywords.includes('bachao'));
  assert.ok(resultHindi.confidenceScore >= 60);

  const resultEnglish = analyzeSpeechDistress('Please emergency help me now');
  assert.equal(resultEnglish.isDistressDetected, true);
  assert.equal(resultEnglish.isDirectSOSTrigger, true);
  assert.ok(resultEnglish.matchedKeywords.includes('help'));
  assert.ok(resultEnglish.matchedKeywords.includes('emergency'));
  assert.ok(resultEnglish.confidenceScore >= 80);

  const resultCalm = analyzeSpeechDistress('I am having a pleasant coffee with friends');
  assert.equal(resultCalm.isDistressDetected, false);
  assert.equal(resultCalm.isDirectSOSTrigger, false);
  assert.equal(resultCalm.matchedKeywords.length, 0);
});

test('evaluateMotionDistress flags violent shake or fall above threshold', () => {
  const hardFall = evaluateMotionDistress(32, 25);
  assert.equal(hardFall.isFallOrShake, true);
  assert.ok(hardFall.confidence > 50);

  const gentleWalking = evaluateMotionDistress(9.8, 25);
  assert.equal(gentleWalking.isFallOrShake, false);
});

test('evaluateRouteSafety scores well-lit route higher than dark alley', () => {
  const wellLit = evaluateRouteSafety({
    id: 'r1',
    title: 'Main Boulevard',
    distanceKm: 2.1,
    estimatedMinutes: 24,
    lightingScore: 95,
    crowdDensityScore: 80,
    policeStationNearby: true,
    incidentCountOnRoute: 0,
    pathCoordinates: [[28.6139, 77.2090], [28.6200, 77.2150]],
    summary: 'Direct arterial road with CCTV surveillance',
  });

  const darkAlley = evaluateRouteSafety({
    id: 'r2',
    title: 'Back Alley Cut',
    distanceKm: 1.5,
    estimatedMinutes: 16,
    lightingScore: 15,
    crowdDensityScore: 10,
    policeStationNearby: false,
    incidentCountOnRoute: 3,
    pathCoordinates: [[28.6139, 77.2090], [28.6200, 77.2150]],
    summary: 'Short narrow unlit lane behind warehouses',
  });

  assert.ok(wellLit.safetyScore > darkAlley.safetyScore);
  assert.equal(wellLit.riskLevel, 'safe');
  assert.equal(darkAlley.riskLevel, 'high_risk');
});
