export interface DistressTriggerKeyword {
  word: string;
  weight: number; // 1 to 10
  language: 'en' | 'hi' | 'all';
  isDirectEmergencyCommand?: boolean;
}

export const DISTRESS_KEYWORDS: DistressTriggerKeyword[] = [
  // Primary Voice-Activated SOS Commands
  { word: 'safesakhi sos', weight: 10, language: 'all', isDirectEmergencyCommand: true },
  { word: 'safesakhi', weight: 9, language: 'all', isDirectEmergencyCommand: true },
  { word: 'sos', weight: 10, language: 'all', isDirectEmergencyCommand: true },
  { word: 'help me', weight: 10, language: 'en', isDirectEmergencyCommand: true },
  { word: 'help', weight: 9, language: 'en', isDirectEmergencyCommand: true },
  { word: 'bachao', weight: 10, language: 'hi', isDirectEmergencyCommand: true },

  // Secondary Distress Phrases
  { word: 'save me', weight: 9, language: 'en' },
  { word: 'chodo', weight: 9, language: 'hi' },
  { word: 'leave me', weight: 8, language: 'en' },
  { word: 'emergency', weight: 8, language: 'en' },
  { word: 'police', weight: 7, language: 'all' },
  { word: 'danger', weight: 6, language: 'en' },
  { word: 'madad', weight: 9, language: 'hi' },
  { word: 'khatra', weight: 8, language: 'hi' },
  { word: 'attack', weight: 9, language: 'en' },
  { word: 'ruk jao', weight: 7, language: 'hi' },
];

export interface DistressAnalysisResult {
  isDistressDetected: boolean;
  isDirectSOSTrigger: boolean;
  confidenceScore: number; // 0 to 100
  matchedKeywords: string[];
  directCommandsMatched: string[];
  reason: string;
}

/**
 * Analyzes speech transcript or text for distress signals using fuzzy boundary matching.
 */
export function analyzeSpeechDistress(
  transcript: string,
  threshold = 60
): DistressAnalysisResult {
  const normalized = transcript.toLowerCase().trim();
  if (!normalized) {
    return {
      isDistressDetected: false,
      isDirectSOSTrigger: false,
      confidenceScore: 0,
      matchedKeywords: [],
      directCommandsMatched: [],
      reason: 'No audio transcript detected',
    };
  }

  const matchedKeywords: string[] = [];
  const directCommandsMatched: string[] = [];
  let totalWeight = 0;

  for (const item of DISTRESS_KEYWORDS) {
    // Check for exact phrase boundary or inclusion
    const regex = new RegExp(`(^|\\s|[.,!?;])${item.word}($|\\s|[.,!?;])`, 'i');
    if (regex.test(normalized) || normalized.includes(item.word)) {
      matchedKeywords.push(item.word);
      totalWeight += item.weight;
      if (item.isDirectEmergencyCommand) {
        directCommandsMatched.push(item.word);
      }
    }
  }

  // Calculate composite confidence score (0 to 100)
  // Direct voice commands like 'safesakhi sos' immediately jump to 95-99%
  let confidenceScore = 0;
  if (matchedKeywords.length > 0) {
    if (directCommandsMatched.length > 0) {
      confidenceScore = Math.min(99, Math.max(88, totalWeight * 8 + (matchedKeywords.length - 1) * 10));
    } else {
      confidenceScore = Math.min(99, Math.round(totalWeight * 7.5 + (matchedKeywords.length - 1) * 15));
    }
  }

  // A direct trigger is when primary phrases like 'safesakhi sos', 'help', or 'bachao' are spoken
  const isDirectSOSTrigger =
    directCommandsMatched.length > 0 ||
    normalized.includes('safesakhi sos') ||
    normalized.includes('safe sakhi sos') ||
    normalized.includes('sos');

  const isDistressDetected = isDirectSOSTrigger || confidenceScore >= threshold;

  const reason = isDirectSOSTrigger
    ? `🚨 Direct Voice SOS Trigger Detected: "${directCommandsMatched.join(', ')}"`
    : isDistressDetected
    ? `Distress detected (${matchedKeywords.join(', ')}) with ${confidenceScore}% confidence`
    : matchedKeywords.length > 0
    ? `Keyword matched (${matchedKeywords.join(', ')}) but below trigger threshold (${confidenceScore}% vs ${threshold}%)`
    : 'No distress keywords identified in speech';

  return {
    isDistressDetected,
    isDirectSOSTrigger,
    confidenceScore,
    matchedKeywords,
    directCommandsMatched,
    reason,
  };
}

/**
 * Evaluates motion sensor data (e.g., violent shake or sudden deceleration/fall).
 */
export function evaluateMotionDistress(
  accelerationTotal: number, // m/s^2
  threshold = 25
): { isFallOrShake: boolean; confidence: number } {
  if (accelerationTotal >= threshold) {
    const confidence = Math.min(95, Math.round((accelerationTotal / threshold) * 60));
    return { isFallOrShake: true, confidence };
  }
  return { isFallOrShake: false, confidence: 10 };
}
