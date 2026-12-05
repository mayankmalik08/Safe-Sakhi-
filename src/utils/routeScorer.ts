import { RiskLevel, SafeRouteSuggestion } from '../types';

export interface RouteParams {
  id: string;
  title: string;
  distanceKm: number;
  estimatedMinutes: number;
  lightingScore: number; // 0-100
  crowdDensityScore: number; // 0-100
  policeStationNearby: boolean;
  incidentCountOnRoute: number;
  pathCoordinates: Array<[number, number]>;
  summary: string;
}

/**
 * Computes safety score (0-100) where 100 is maximum safety.
 */
export function evaluateRouteSafety(route: RouteParams): SafeRouteSuggestion {
  // Lighting weight: 35%
  // Crowd footfall weight: 25%
  // Police presence bonus: +15%
  // Incident penalty: up to -40%
  const lightingPortion = (route.lightingScore / 100) * 35;
  const crowdPortion = (route.crowdDensityScore / 100) * 25;
  const policeBonus = route.policeStationNearby ? 15 : 0;
  const incidentPenalty = Math.min(40, route.incidentCountOnRoute * 8);

  const rawSafetyScore = 25 + lightingPortion + crowdPortion + policeBonus - incidentPenalty;
  const safetyScore = Math.max(15, Math.min(99, Math.round(rawSafetyScore)));

  let riskLevel: RiskLevel = 'safe';
  if (safetyScore < 45) {
    riskLevel = 'high_risk';
  } else if (safetyScore < 70) {
    riskLevel = 'caution';
  }

  const highlights: string[] = [];
  if (route.lightingScore >= 80) highlights.push('Bright LED streetlights active');
  if (route.crowdDensityScore >= 70) highlights.push('Continuous public footfall & active shops');
  if (route.policeStationNearby) highlights.push('Direct coverage by local police patrol kiosk');
  if (route.incidentCountOnRoute === 0) highlights.push('Zero reported incidents in past 30 days');
  if (safetyScore < 50) highlights.push('Caution: isolated stretches with limited visibility');

  return {
    id: route.id,
    title: route.title,
    summary: route.summary,
    distanceKm: route.distanceKm,
    estimatedMinutes: route.estimatedMinutes,
    safetyScore,
    riskLevel,
    lightingScore: route.lightingScore,
    crowdDensityScore: route.crowdDensityScore,
    policeStationNearby: route.policeStationNearby,
    pathCoordinates: route.pathCoordinates,
    highlights,
  };
}
