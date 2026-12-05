import { RiskLevel } from '../types';

export interface RiskEvaluationInput {
  hourOfDay: number; // 0 - 23
  recentIncidentsCount: number; // e.g. 0 - 10+
  lightingScore: number; // 0 - 100 (100 = brightly lit)
  crowdDensityScore: number; // 0 - 100 (100 = active public footfall)
  hasPoliceProximity?: boolean; // within 500m
  isReportedDangerZone?: boolean;
}

export interface RiskEvaluationResult {
  score: number; // 0 (safest) to 100 (highest risk)
  level: RiskLevel;
  breakdown: {
    timeFactor: number;
    incidentFactor: number;
    lightingFactor: number;
    crowdFactor: number;
    proximityFactor: number;
  };
  recommendations: string[];
}

/**
 * Calculates a composite risk score (0-100) from contextual parameters.
 * Note: Initial risk scores are derived from rule-based contextual indicators
 * and community reports.
 */
export function calculateRiskScore(input: RiskEvaluationInput): RiskEvaluationResult {
  const {
    hourOfDay,
    recentIncidentsCount,
    lightingScore,
    crowdDensityScore,
    hasPoliceProximity = false,
    isReportedDangerZone = false,
  } = input;

  // 1. Time Factor (0-30 points)
  // Night (22:00 - 05:00): high risk (25-30)
  // Late evening (19:00 - 22:00) or dawn (05:00 - 07:00): moderate risk (15-20)
  // Daytime (07:00 - 19:00): low risk (5)
  let timeFactor = 5;
  if (hourOfDay >= 22 || hourOfDay < 5) {
    timeFactor = 30;
  } else if ((hourOfDay >= 19 && hourOfDay < 22) || (hourOfDay >= 5 && hourOfDay < 7)) {
    timeFactor = 18;
  }

  // 2. Incident Factor (0-35 points)
  // Cap at 7+ incidents
  const incidentFactor = Math.min(35, recentIncidentsCount * 5);

  // 3. Poor Lighting Factor (0-20 points)
  // lightingScore: 100 means well lit (0 points added), 0 means pitch dark (20 points added)
  const clampedLighting = Math.max(0, Math.min(100, lightingScore));
  const lightingFactor = Math.round(((100 - clampedLighting) / 100) * 20);

  // 4. Low Crowd / Desolation Factor (0-15 points)
  const clampedCrowd = Math.max(0, Math.min(100, crowdDensityScore));
  const crowdFactor = Math.round(((100 - clampedCrowd) / 100) * 15);

  // 5. Modifiers
  let proximityFactor = 0;
  if (hasPoliceProximity) {
    proximityFactor -= 15; // Safe haven bonus
  }
  if (isReportedDangerZone) {
    proximityFactor += 20; // Critical danger flag
  }

  const rawScore = timeFactor + incidentFactor + lightingFactor + crowdFactor + proximityFactor;
  const score = Math.max(5, Math.min(98, rawScore));

  let level: RiskLevel = 'safe';
  if (score >= 65) {
    level = 'high_risk';
  } else if (score >= 38) {
    level = 'caution';
  }

  const recommendations: string[] = [];
  if (level === 'high_risk') {
    recommendations.push('High-risk alert: Travel via major illuminated roads or hire verified transit.');
    recommendations.push('Activate live tracking and notify your trusted SOS circle.');
  } else if (level === 'caution') {
    recommendations.push('Exercise caution: Low illumination or isolated stretches detected.');
    recommendations.push('Keep emergency check-in timer enabled.');
  } else {
    recommendations.push('Area currently evaluated as safe with active footfall.');
  }

  if (lightingScore < 40) {
    recommendations.push('Warning: Poor street illumination reported in this sector.');
  }

  return {
    score,
    level,
    breakdown: {
      timeFactor,
      incidentFactor,
      lightingFactor,
      crowdFactor,
      proximityFactor,
    },
    recommendations,
  };
}
