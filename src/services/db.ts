import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  UserProfile,
  TrustedContact,
  IncidentReport,
  EmergencyAlert,
  RiskZone,
  SafetyHotspot,
  SafetyCheckin,
} from '../types';
import {
  INITIAL_USER,
  INITIAL_ADMIN,
  INITIAL_CONTACTS,
  INITIAL_RISK_ZONES,
  INITIAL_SAFETY_HOTSPOTS,
  INITIAL_INCIDENTS,
  INITIAL_ALERTS,
  INITIAL_CHECKINS,
} from './mockData';

const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.includes('supabase.co') &&
  supabaseAnonKey !== 'your-anon-key'
);

let supabaseClient: SupabaseClient | null = null;
if (isSupabaseConfigured) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.warn('Failed to initialize real Supabase client, using interactive local store:', err);
    supabaseClient = null;
  }
}

export const supabase = supabaseClient;

// Local Storage Keys
const STORAGE_KEYS = {
  USERS: 'safesakhi_users_v1',
  CONTACTS: 'safesakhi_contacts_v1',
  INCIDENTS: 'safesakhi_incidents_v1',
  ALERTS: 'safesakhi_alerts_v1',
  CHECKINS: 'safesakhi_checkins_v1',
  RISK_ZONES: 'safesakhi_risk_zones_v1',
  HOTSPOTS: 'safesakhi_hotspots_v1',
};

// Initialize Storage with seed data if absent
function getStored<T>(key: string, defaultData: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Local storage read error for key:', key, e);
    return defaultData;
  }
}

function setStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Local storage write error for key:', key, e);
  }
}

export const dbService = {
  // Profiles
  async getProfile(id: string): Promise<UserProfile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
      if (!error && data) return data;
    }
    const users = getStored<UserProfile[]>(STORAGE_KEYS.USERS, [INITIAL_USER, INITIAL_ADMIN]);
    return users.find((u) => u.id === id) || null;
  },

  async updateProfile(id: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').update(updates).eq('id', id).select().single();
      if (!error && data) return data;
    }
    const users = getStored<UserProfile[]>(STORAGE_KEYS.USERS, [INITIAL_USER, INITIAL_ADMIN]);
    const idx = users.findIndex((u) => u.id === id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      setStored(STORAGE_KEYS.USERS, users);
      return users[idx];
    }
    throw new Error('User not found');
  },

  async getAllUsers(): Promise<UserProfile[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('profiles').select('*');
      if (!error && data) return data;
    }
    return getStored<UserProfile[]>(STORAGE_KEYS.USERS, [INITIAL_USER, INITIAL_ADMIN]);
  },

  // Trusted Contacts
  async getTrustedContacts(userId: string): Promise<TrustedContact[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('trusted_contacts')
        .select('*')
        .eq('user_id', userId)
        .order('priority', { ascending: true });
      if (!error && data) return data;
    }
    const contacts = getStored<TrustedContact[]>(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
    return contacts
      .filter((c) => c.userId === userId)
      .sort((a, b) => a.priority - b.priority);
  },

  async addTrustedContact(contact: Omit<TrustedContact, 'id' | 'createdAt'>): Promise<TrustedContact> {
    const newContact: TrustedContact = {
      ...contact,
      id: `cnt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('trusted_contacts').insert(newContact).select().single();
      if (!error && data) return data;
    }

    const contacts = getStored<TrustedContact[]>(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
    contacts.push(newContact);
    setStored(STORAGE_KEYS.CONTACTS, contacts);
    return newContact;
  },

  async updateTrustedContact(id: string, updates: Partial<TrustedContact>): Promise<TrustedContact> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('trusted_contacts').update(updates).eq('id', id).select().single();
      if (!error && data) return data;
    }

    const contacts = getStored<TrustedContact[]>(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
    const idx = contacts.findIndex((c) => c.id === id);
    if (idx >= 0) {
      contacts[idx] = { ...contacts[idx], ...updates };
      setStored(STORAGE_KEYS.CONTACTS, contacts);
      return contacts[idx];
    }
    throw new Error('Contact not found');
  },

  async deleteTrustedContact(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('trusted_contacts').delete().eq('id', id);
      return;
    }

    const contacts = getStored<TrustedContact[]>(STORAGE_KEYS.CONTACTS, INITIAL_CONTACTS);
    const filtered = contacts.filter((c) => c.id !== id);
    setStored(STORAGE_KEYS.CONTACTS, filtered);
  },

  // Emergency Alerts
  async getEmergencyAlerts(userId?: string): Promise<EmergencyAlert[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from('emergency_alerts').select('*').order('created_at', { ascending: false });
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (!error && data) return data;
    }

    const alerts = getStored<EmergencyAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    if (userId) {
      return alerts.filter((a) => a.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
    return alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  async createEmergencyAlert(alert: Omit<EmergencyAlert, 'id' | 'timestamp' | 'shareableTrackingUrl'>): Promise<EmergencyAlert> {
    const alertId = `alt_${Date.now()}`;
    const newAlert: EmergencyAlert = {
      ...alert,
      id: alertId,
      timestamp: new Date().toISOString(),
      shareableTrackingUrl: `${window.location.origin}/#emergency-sos?trackId=${alertId}`,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('emergency_alerts').insert(newAlert).select().single();
      if (!error && data) return data;
    }

    const alerts = getStored<EmergencyAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    alerts.unshift(newAlert);
    setStored(STORAGE_KEYS.ALERTS, alerts);
    return newAlert;
  },

  async updateEmergencyAlert(id: string, updates: Partial<EmergencyAlert>): Promise<EmergencyAlert> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('emergency_alerts').update(updates).eq('id', id).select().single();
      if (!error && data) return data;
    }

    const alerts = getStored<EmergencyAlert[]>(STORAGE_KEYS.ALERTS, INITIAL_ALERTS);
    const idx = alerts.findIndex((a) => a.id === id);
    if (idx >= 0) {
      alerts[idx] = { ...alerts[idx], ...updates };
      setStored(STORAGE_KEYS.ALERTS, alerts);
      return alerts[idx];
    }
    throw new Error('Alert not found');
  },

  // Incident Reports
  async getIncidents(): Promise<IncidentReport[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('incident_reports').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    }

    return getStored<IncidentReport[]>(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS);
  },

  async reportIncident(incident: Omit<IncidentReport, 'id' | 'timestamp' | 'upvotes' | 'status'>): Promise<IncidentReport> {
    const newIncident: IncidentReport = {
      ...incident,
      id: `inc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      upvotes: 1,
      status: 'verified',
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('incident_reports').insert(newIncident).select().single();
      if (!error && data) return data;
    }

    const incidents = getStored<IncidentReport[]>(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS);
    incidents.unshift(newIncident);
    setStored(STORAGE_KEYS.INCIDENTS, incidents);
    return newIncident;
  },

  async upvoteIncident(id: string): Promise<number> {
    const incidents = getStored<IncidentReport[]>(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS);
    const idx = incidents.findIndex((i) => i.id === id);
    if (idx >= 0) {
      incidents[idx].upvotes += 1;
      setStored(STORAGE_KEYS.INCIDENTS, incidents);
      return incidents[idx].upvotes;
    }
    return 0;
  },

  async updateIncidentStatus(id: string, status: IncidentReport['status']): Promise<void> {
    const incidents = getStored<IncidentReport[]>(STORAGE_KEYS.INCIDENTS, INITIAL_INCIDENTS);
    const idx = incidents.findIndex((i) => i.id === id);
    if (idx >= 0) {
      incidents[idx].status = status;
      setStored(STORAGE_KEYS.INCIDENTS, incidents);
    }
  },

  // Safety Check-ins
  async getSafetyCheckins(userId: string): Promise<SafetyCheckin[]> {
    const checkins = getStored<SafetyCheckin[]>(STORAGE_KEYS.CHECKINS, INITIAL_CHECKINS);
    return checkins.filter((c) => c.userId === userId).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  },

  async createSafetyCheckin(checkin: Omit<SafetyCheckin, 'id' | 'startTime'>): Promise<SafetyCheckin> {
    const newCheckin: SafetyCheckin = {
      ...checkin,
      id: `chk_${Date.now()}`,
      startTime: new Date().toISOString(),
    };
    const checkins = getStored<SafetyCheckin[]>(STORAGE_KEYS.CHECKINS, INITIAL_CHECKINS);
    checkins.unshift(newCheckin);
    setStored(STORAGE_KEYS.CHECKINS, checkins);
    return newCheckin;
  },

  async updateSafetyCheckin(id: string, updates: Partial<SafetyCheckin>): Promise<SafetyCheckin> {
    const checkins = getStored<SafetyCheckin[]>(STORAGE_KEYS.CHECKINS, INITIAL_CHECKINS);
    const idx = checkins.findIndex((c) => c.id === id);
    if (idx >= 0) {
      checkins[idx] = { ...checkins[idx], ...updates };
      setStored(STORAGE_KEYS.CHECKINS, checkins);
      return checkins[idx];
    }
    throw new Error('Checkin not found');
  },

  // Map Data
  getRiskZones(): RiskZone[] {
    return getStored<RiskZone[]>(STORAGE_KEYS.RISK_ZONES, INITIAL_RISK_ZONES);
  },

  getSafetyHotspots(): SafetyHotspot[] {
    return getStored<SafetyHotspot[]>(STORAGE_KEYS.HOTSPOTS, INITIAL_SAFETY_HOTSPOTS);
  },

  resetDemoData(): void {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CONTACTS);
    localStorage.removeItem(STORAGE_KEYS.INCIDENTS);
    localStorage.removeItem(STORAGE_KEYS.ALERTS);
    localStorage.removeItem(STORAGE_KEYS.CHECKINS);
    localStorage.removeItem(STORAGE_KEYS.RISK_ZONES);
    localStorage.removeItem(STORAGE_KEYS.HOTSPOTS);
  },
};
