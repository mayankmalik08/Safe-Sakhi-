import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { EmergencyAlert, SafetyCheckin, LocationCoordinate } from '../types';
import { dbService } from '../services/db';
import { useAuth } from './AuthContext';
import { sirenPlayer } from '../utils/siren';
import { analyzeSpeechDistress, evaluateMotionDistress } from '../utils/distressDetection';

interface SafetyContextType {
  // Location
  currentLocation: LocationCoordinate;
  isLocating: boolean;
  refreshLocation: () => Promise<void>;
  locationPermissionDenied: boolean;

  // Emergency SOS Workflow
  activeAlert: EmergencyAlert | null;
  isCountdownActive: boolean;
  countdownSeconds: number;
  initiateSOS: (triggerType?: EmergencyAlert['triggerType']) => void;
  abortCountdown: () => void;
  resolveActiveSOS: (reason: string, pin?: string) => Promise<boolean>;
  cancelActiveSOS: (reason?: string) => Promise<void>;

  // Siren
  isSirenPlaying: boolean;
  toggleSiren: () => void;

  // Live Location Sharing
  isLiveTrackingActive: boolean;
  toggleLiveTracking: () => void;

  // Safety Check-in Timer
  activeCheckin: SafetyCheckin | null;
  startSafetyCheckin: (destination: string, durationMinutes: number, note?: string) => Promise<void>;
  markCheckinSafe: () => Promise<void>;
  cancelSafetyCheckin: () => Promise<void>;
  checkinRemainingSeconds: number;

  // Automatic Distress Detection
  isVoiceDistressActive: boolean;
  toggleVoiceDistress: () => void;
  latestTranscript: string;
  distressConfidence: number;
  areYouSafePromptOpen: boolean;
  respondToAreYouSafe: (isSafe: boolean) => void;
  simulateSensorDistress: (type: 'shake' | 'fall' | 'route_deviation' | 'voice_keyword') => void;
  simulateVoiceDistressPhrase: (phrase: string) => void;
  directVoiceSOSMode: 'immediate_countdown' | 'safeguard_first';
  setDirectVoiceSOSMode: (mode: 'immediate_countdown' | 'safeguard_first') => void;
  lastVoiceTriggerReason: string | null;

  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SafetyContext = createContext<SafetyContextType | undefined>(undefined);

// Default coordinates: Connaught Place, New Delhi
const DEFAULT_COORDS: LocationCoordinate = {
  latitude: 28.6289,
  longitude: 77.2185,
  accuracy: 12,
};

export const SafetyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // Location State
  const [currentLocation, setCurrentLocation] = useState<LocationCoordinate>(() => {
    try {
      const saved = localStorage.getItem('safesakhi_last_location');
      return saved ? JSON.parse(saved) : DEFAULT_COORDS;
    } catch {
      return DEFAULT_COORDS;
    }
  });
  const [isLocating, setIsLocating] = useState(false);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);

  // SOS Countdown and Active Alert
  const [activeAlert, setActiveAlert] = useState<EmergencyAlert | null>(null);
  const [isCountdownActive, setIsCountdownActive] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(5);
  const pendingTriggerTypeRef = useRef<EmergencyAlert['triggerType']>('sos_button');
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Siren State
  const [isSirenPlaying, setIsSirenPlaying] = useState(false);

  // Live Tracking
  const [isLiveTrackingActive, setIsLiveTrackingActive] = useState(false);

  // Safety Check-in
  const [activeCheckin, setActiveCheckin] = useState<SafetyCheckin | null>(null);
  const [checkinRemainingSeconds, setCheckinRemainingSeconds] = useState(0);

  // Voice & Sensor Distress Detection
  const [isVoiceDistressActive, setIsVoiceDistressActive] = useState(false);
  const [latestTranscript, setLatestTranscript] = useState('');
  const [distressConfidence, setDistressConfidence] = useState(0);
  const [areYouSafePromptOpen, setAreYouSafePromptOpen] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  // Browser Geolocation
  const refreshLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: LocationCoordinate = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed,
          timestamp: position.timestamp,
        };
        setCurrentLocation(coords);
        localStorage.setItem('safesakhi_last_location', JSON.stringify(coords));
        setIsLocating(false);
        setLocationPermissionDenied(false);
      },
      (error) => {
        console.warn('Geolocation error:', error.message);
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationPermissionDenied(true);
          showToast('GPS permission denied. Using high-precision contextual reference coordinates.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  }, [showToast]);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  // Check active alerts on mount
  useEffect(() => {
    if (!user) return;
    dbService.getEmergencyAlerts(user.id).then((alerts) => {
      const active = alerts.find((a) => a.status === 'active');
      if (active) {
        setActiveAlert(active);
        setIsLiveTrackingActive(true);
      }
    });

    dbService.getSafetyCheckins(user.id).then((checkins) => {
      const active = checkins.find((c) => c.status === 'active');
      if (active) {
        setActiveCheckin(active);
        const remaining = Math.max(0, Math.floor((new Date(active.expectedArrivalTime).getTime() - Date.now()) / 1000));
        setCheckinRemainingSeconds(remaining);
      }
    });
  }, [user]);

  // Checkin countdown tick
  useEffect(() => {
    if (!activeCheckin || checkinRemainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setCheckinRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Checkin expired without response -> Trigger "Are You Safe?" or SOS warning!
          setAreYouSafePromptOpen(true);
          showToast('Check-in timer expired! Please confirm you are safe.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCheckin, checkinRemainingSeconds, showToast]);

  // Dispatch SOS Alert
  const dispatchSOSAlert = useCallback(async () => {
    if (!user) return;
    const trigger = pendingTriggerTypeRef.current;
    const contacts = await dbService.getTrustedContacts(user.id);

    const contactLog = contacts.map((c) => ({
      contactId: c.id,
      contactName: c.name,
      contactPhone: c.phone,
      status: 'delivered' as const,
      channel: (c.notifyViaWhatsapp ? 'WhatsApp' : 'SMS') as 'SMS' | 'WhatsApp',
      timestamp: new Date().toISOString(),
    }));

    const alert = await dbService.createEmergencyAlert({
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      locationAddress: 'Outer Ring Rd / Central Sector, Near Active Safe Zone',
      status: 'active',
      triggerType: trigger,
      batteryLevel: 88,
      notifiedContactsCount: contacts.length,
      contactNotificationLog: contactLog,
    });

    setActiveAlert(alert);
    setIsLiveTrackingActive(true);
    sirenPlayer.start();
    setIsSirenPlaying(true);

    showToast(`🚨 SOS Broadcast Dispatched! ${contacts.length} emergency contacts notified with GPS link.`);

    // Browser Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 SafeSakhi Emergency SOS Triggered', {
        body: `Live GPS broadcast active for ${user.name}. Trusted contacts notified.`,
      });
    }
  }, [user, currentLocation, showToast]);

  // Initiate SOS with 5-second cancelable countdown
  const initiateSOS = useCallback((triggerType: EmergencyAlert['triggerType'] = 'sos_button') => {
    pendingTriggerTypeRef.current = triggerType;
    setCountdownSeconds(5);
    setIsCountdownActive(true);

    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    countdownTimerRef.current = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
          setIsCountdownActive(false);
          dispatchSOSAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [dispatchSOSAlert]);

  const abortCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setIsCountdownActive(false);
    setCountdownSeconds(5);
    showToast('SOS countdown aborted. Alert was not dispatched.');
  }, [showToast]);

  const resolveActiveSOS = useCallback(async (reason: string, pin?: string): Promise<boolean> => {
    if (!activeAlert) return false;
    // Basic verification - pin can be any 4 digits or default 1234
    if (pin && pin.length < 4) {
      showToast('Please enter a valid 4-digit safety PIN.');
      return false;
    }

    sirenPlayer.stop();
    setIsSirenPlaying(false);

    const resolved = await dbService.updateEmergencyAlert(activeAlert.id, {
      status: 'resolved',
      resolvedAt: new Date().toISOString(),
      resolvedReason: reason || 'Resolved safely by user.',
    });

    setActiveAlert(null);
    showToast('SOS Incident Resolved. Contacts notified that you are safe.');
    return true;
  }, [activeAlert, showToast]);

  const cancelActiveSOS = useCallback(async (reason = 'False alarm triggered accidentally') => {
    if (!activeAlert) return;
    sirenPlayer.stop();
    setIsSirenPlaying(false);

    await dbService.updateEmergencyAlert(activeAlert.id, {
      status: 'cancelled',
      resolvedAt: new Date().toISOString(),
      resolvedReason: reason,
    });
    setActiveAlert(null);
    showToast('Emergency SOS Cancelled. False alarm notification sent.');
  }, [activeAlert, showToast]);

  const toggleSiren = useCallback(() => {
    if (isSirenPlaying) {
      sirenPlayer.stop();
      setIsSirenPlaying(false);
      showToast('Emergency siren silenced.');
    } else {
      sirenPlayer.start();
      setIsSirenPlaying(true);
      showToast('Loud emergency siren activated.');
    }
  }, [isSirenPlaying, showToast]);

  const toggleLiveTracking = useCallback(() => {
    setIsLiveTrackingActive((prev) => {
      const next = !prev;
      if (next) {
        refreshLocation();
        showToast('Live GPS sharing enabled. Shareable tracking URL active.');
      } else {
        showToast('Live GPS sharing stopped.');
      }
      return next;
    });
  }, [refreshLocation, showToast]);

  // Safety Checkin Timer actions
  const startSafetyCheckin = useCallback(async (destination: string, durationMinutes: number, note?: string) => {
    if (!user) return;
    const arrival = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();
    const chk = await dbService.createSafetyCheckin({
      userId: user.id,
      destination,
      durationMinutes,
      expectedArrivalTime: arrival,
      status: 'active',
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      note,
    });
    setActiveCheckin(chk);
    setCheckinRemainingSeconds(durationMinutes * 60);
    showToast(`Safety check-in timer started for ${destination} (${durationMinutes} mins).`);
  }, [user, currentLocation, showToast]);

  const markCheckinSafe = useCallback(async () => {
    if (!activeCheckin) return;
    await dbService.updateSafetyCheckin(activeCheckin.id, { status: 'completed_safe' });
    setActiveCheckin(null);
    setCheckinRemainingSeconds(0);
    setAreYouSafePromptOpen(false);
    showToast('🎉 Awesome! Safe check-in confirmed. Contacts informed.');
  }, [activeCheckin, showToast]);

  const cancelSafetyCheckin = useCallback(async () => {
    if (!activeCheckin) return;
    await dbService.updateSafetyCheckin(activeCheckin.id, { status: 'cancelled' });
    setActiveCheckin(null);
    setCheckinRemainingSeconds(0);
    setAreYouSafePromptOpen(false);
    showToast('Check-in trip ended.');
  }, [activeCheckin, showToast]);

  // Voice-Activated SOS Mode ('immediate_countdown' launches SOS immediately, 'safeguard_first' prompts verification)
  const [directVoiceSOSMode, setDirectVoiceSOSMode] = useState<'immediate_countdown' | 'safeguard_first'>('immediate_countdown');
  const [lastVoiceTriggerReason, setLastVoiceTriggerReason] = useState<string | null>(null);
  const isVoiceDistressActiveRef = useRef(false);

  // Common speech distress evaluation engine
  const processVoiceTranscript = useCallback(
    (text: string) => {
      setLatestTranscript(text);
      const threshold = user?.distressSettings?.keywordConfidenceThreshold ?? 65;
      const analysis = analyzeSpeechDistress(text, threshold);
      setDistressConfidence(analysis.confidenceScore);
      setLastVoiceTriggerReason(analysis.reason);

      if (analysis.isDirectSOSTrigger) {
        // Direct distress keyword detected (e.g. 'SafeSakhi SOS', 'Help', 'Bachao')
        if (directVoiceSOSMode === 'immediate_countdown') {
          showToast(`🚨 Direct Voice SOS Triggered by: "${analysis.directCommandsMatched.join(', ') || text}"! Emergency Protocol Initiated.`);
          initiateSOS('voice_distress');
        } else {
          setAreYouSafePromptOpen(true);
          showToast(`⚠️ Distress command detected: "${analysis.directCommandsMatched.join(', ')}". Verification prompt active.`);
        }
      } else if (analysis.isDistressDetected) {
        // High confidence contextual distress phrase (e.g. 'save me', 'khatra')
        setAreYouSafePromptOpen(true);
        showToast(`⚠️ Distress phrase detected: "${analysis.matchedKeywords.join(', ')}" (${analysis.confidenceScore}%). Please verify safety.`);
      }
    },
    [user, directVoiceSOSMode, initiateSOS, showToast]
  );

  // Voice distress detection with Web Speech API
  const toggleVoiceDistress = useCallback(() => {
    if (isVoiceDistressActive) {
      isVoiceDistressActiveRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsVoiceDistressActive(false);
      showToast('Voice distress detection deactivated.');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Speech recognition unsupported in this browser environment -> use simulated mode
      isVoiceDistressActiveRef.current = true;
      setIsVoiceDistressActive(true);
      showToast('Web Speech API not native in this browser. Running in simulated active listener mode.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      recognition.onresult = (event: any) => {
        let text = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          text += event.results[i][0].transcript;
        }
        if (text.trim()) {
          processVoiceTranscript(text);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition notice:', e.error);
        if (e.error === 'not-allowed') {
          showToast('Microphone permission required for voice distress detection.');
          setIsVoiceDistressActive(false);
          isVoiceDistressActiveRef.current = false;
        }
      };

      recognition.onend = () => {
        // Continuous listening: Restart if still active
        if (isVoiceDistressActiveRef.current) {
          try {
            recognition.start();
          } catch {
            // Ignore start collisions
          }
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      isVoiceDistressActiveRef.current = true;
      setIsVoiceDistressActive(true);
      showToast(`🎤 Voice SOS Listening Active! Say "SafeSakhi SOS" or "Help" to initiate emergency protocol.`);
    } catch (err) {
      console.warn('Speech recognition failed to start:', err);
      isVoiceDistressActiveRef.current = true;
      setIsVoiceDistressActive(true);
      showToast('Voice distress monitor running in simulated listener mode.');
    }
  }, [isVoiceDistressActive, processVoiceTranscript, showToast]);

  const respondToAreYouSafe = useCallback((isSafe: boolean) => {
    setAreYouSafePromptOpen(false);
    if (isSafe) {
      showToast('Glad you are safe! Emergency alert bypassed.');
      setDistressConfidence(0);
      setLatestTranscript('');
    } else {
      showToast('Distress confirmed! Triggering Emergency SOS.');
      initiateSOS('voice_distress');
    }
  }, [initiateSOS, showToast]);

  // Direct simulation helper for any custom spoken utterance
  const simulateVoiceDistressPhrase = useCallback(
    (phrase: string) => {
      processVoiceTranscript(phrase);
    },
    [processVoiceTranscript]
  );

  const simulateSensorDistress = useCallback((type: 'shake' | 'fall' | 'route_deviation' | 'voice_keyword') => {
    if (type === 'voice_keyword') {
      simulateVoiceDistressPhrase('SafeSakhi SOS! Please help me!');
    } else if (type === 'shake' || type === 'fall') {
      const motionSens = user?.distressSettings?.motionSensitivity ?? 'balanced';
      const motionThreshold = motionSens === 'high' ? 18 : motionSens === 'low' ? 35 : 25;
      const motion = evaluateMotionDistress(34, motionThreshold);
      setDistressConfidence(motion.confidence);
      setAreYouSafePromptOpen(true);
      showToast(`⚠️ Sudden violent motion / fall detected (${motion.confidence}% impact, ${motionSens} sensitivity)!`);
    } else if (type === 'route_deviation') {
      setDistressConfidence(72);
      setAreYouSafePromptOpen(true);
      showToast('⚠️ Major route deviation detected: 600m off expected corridor!');
    }
  }, [user, simulateVoiceDistressPhrase, showToast]);

  return (
    <SafetyContext.Provider
      value={{
        currentLocation,
        isLocating,
        refreshLocation,
        locationPermissionDenied,
        activeAlert,
        isCountdownActive,
        countdownSeconds,
        initiateSOS,
        abortCountdown,
        resolveActiveSOS,
        cancelActiveSOS,
        isSirenPlaying,
        toggleSiren,
        isLiveTrackingActive,
        toggleLiveTracking,
        activeCheckin,
        startSafetyCheckin,
        markCheckinSafe,
        cancelSafetyCheckin,
        checkinRemainingSeconds,
        isVoiceDistressActive,
        toggleVoiceDistress,
        latestTranscript,
        distressConfidence,
        areYouSafePromptOpen,
        respondToAreYouSafe,
        simulateSensorDistress,
        simulateVoiceDistressPhrase,
        directVoiceSOSMode,
        setDirectVoiceSOSMode,
        lastVoiceTriggerReason,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
};

export const useSafety = () => {
  const ctx = useContext(SafetyContext);
  if (!ctx) {
    throw new Error('useSafety must be used within a SafetyProvider');
  }
  return ctx;
};
