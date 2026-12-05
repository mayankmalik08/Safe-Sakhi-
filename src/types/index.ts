export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  bloodGroup?: string;
  medicalNotes?: string;
  emergencyNote?: string;
  language: string;
  isPhoneVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
  permissions: {
    location: boolean;
    microphone: boolean;
    notifications: boolean;
  };
  distressSettings?: {
    keywordConfidenceThreshold: number; // 30 - 90 %
    audioAmplitudeThreshold: number; // 20 - 95 %
    motionSensitivity: 'low' | 'balanced' | 'high';
    enableAutoEscalation: boolean;
    escalationDelaySeconds: number; // 10, 15, 30
  };
}

export interface TrustedContact {
  id: string;
  userId: string;
  name: string;
  phone: string;
  relationship: 'Parent' | 'Sibling' | 'Partner' | 'Friend' | 'Guardian' | 'Colleague' | 'Other';
  priority: number; // 1 to 5
  isVerified: boolean;
  notifyViaSms: boolean;
  notifyViaWhatsapp: boolean;
  notifyViaCall: boolean;
  createdAt: string;
}

export type IncidentCategory =
  | 'harassment'
  | 'stalking'
  | 'unsafe_location'
  | 'transport_concern'
  | 'online_abuse'
  | 'poor_lighting'
  | 'suspicious_activity'
  | 'other';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface IncidentReport {
  id: string;
  userId?: string;
  authorName: string;
  isAnonymous: boolean;
  category: IncidentCategory;
  severity: IncidentSeverity;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  locationName: string;
  timestamp: string;
  evidenceUrl?: string;
  upvotes: number;
  status: 'pending' | 'verified' | 'resolved' | 'dismissed';
}

export type AlertStatus = 'active' | 'resolved' | 'cancelled' | 'test';

export interface EmergencyAlert {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  latitude: number;
  longitude: number;
  locationAddress: string;
  timestamp: string;
  status: AlertStatus;
  triggerType: 'sos_button' | 'voice_distress' | 'shake_fall' | 'checkin_timeout' | 'route_deviation';
  batteryLevel?: number;
  notifiedContactsCount: number;
  contactNotificationLog: Array<{
    contactId: string;
    contactName: string;
    contactPhone: string;
    status: 'sent' | 'delivered' | 'acknowledged';
    channel: 'SMS' | 'WhatsApp';
    timestamp: string;
  }>;
  shareableTrackingUrl: string;
  resolvedAt?: string;
  resolvedReason?: string;
}

export interface LocationCoordinate {
  latitude: number;
  longitude: number;
  timestamp?: number;
  accuracy?: number;
  speed?: number | null;
}

export interface SafetyCheckin {
  id: string;
  userId: string;
  destination: string;
  latitude?: number;
  longitude?: number;
  durationMinutes: number;
  startTime: string;
  expectedArrivalTime: string;
  status: 'active' | 'completed_safe' | 'escalated_sos' | 'cancelled';
  note?: string;
}

export type RiskLevel = 'safe' | 'caution' | 'high_risk';

export interface RiskZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  recentIncidentsCount: number;
  lightingRating: number; // 1-5
  patrolFrequency: 'frequent' | 'occasional' | 'rare';
  description: string;
}

export interface SafetyHotspot {
  id: string;
  name: string;
  type: 'police_station' | 'hospital' | 'metro_station' | '24h_pharmacy' | 'women_booth';
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  isOpen24h: boolean;
}

export interface SafeRouteSuggestion {
  id: string;
  title: string;
  summary: string;
  distanceKm: number;
  estimatedMinutes: number;
  safetyScore: number; // 0-100
  riskLevel: RiskLevel;
  lightingScore: number; // 0-100
  crowdDensityScore: number; // 0-100
  policeStationNearby: boolean;
  pathCoordinates: Array<[number, number]>;
  highlights: string[];
}
