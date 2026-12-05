import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSafety } from '../../context/SafetyContext';
import { useSync } from '../../context/SyncContext';
import { isSupabaseConfigured } from '../../services/db';
import {
  Shield,
  Volume2,
  VolumeX,
  Radio,
  User,
  ShieldAlert,
  LogOut,
  Database,
  ArrowRightLeft,
  WifiOff,
  CloudUpload,
  Mic,
} from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const { user, role, logout, loginAsDemoUser, loginAsDemoAdmin } = useAuth();
  const {
    activeAlert,
    isSirenPlaying,
    toggleSiren,
    isLiveTrackingActive,
    isVoiceDistressActive,
    initiateSOS,
  } = useSafety();
  const { isOnline, pendingCount } = useSync();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-xs">
      {/* Active SOS Emergency Alert Bar */}
      {activeAlert && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold shadow-md animate-pulse">
          <div className="flex items-center gap-2 max-w-xl truncate">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
            <span>🚨 EMERGENCY SOS BROADCAST ACTIVE — GPS live tracking & contacts notified!</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('sos')}
              className="bg-white text-red-700 hover:bg-red-50 px-3 py-1 rounded-full text-xs font-black shadow-sm transition-transform active:scale-95"
            >
              VIEW INCIDENT #{activeAlert.id.slice(-6)}
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo & Tagline */}
        <div
          onClick={() => onNavigate(role === 'admin' ? 'admin' : 'dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-700 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-600/20 group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg sm:text-xl tracking-tight text-slate-900 font-sans">
                Safe<span className="text-purple-600">Sakhi</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700">
                AI System
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-500 font-medium">
              Predict Risk • Detect Distress • Respond Instantly
            </p>
          </div>
        </div>

        {/* Quick Actions & Status */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* DB Mode Pill */}
          <div className="hidden lg:flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200" title={isSupabaseConfigured ? 'Connected to live Supabase Postgres' : 'Running in responsive local storage mode'}>
            <Database className="w-3 h-3 text-purple-600" />
            <span>{isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage Demo'}</span>
          </div>

          {/* Offline / Sync State Indicator */}
          {!isOnline && (
            <button
              onClick={() => onNavigate('incident-report')}
              className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors"
              title="You are currently offline or in simulated dead zone. Reports are queued in IndexedDB."
            >
              <WifiOff className="w-3 h-3 text-amber-700" />
              <span>Offline Mode</span>
            </button>
          )}

          {pendingCount > 0 && (
            <button
              onClick={() => onNavigate('incident-report')}
              className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-900 border border-purple-300 hover:bg-purple-200 transition-colors"
              title={`${pendingCount} report(s) queued offline. Click to view background sync.`}
            >
              <CloudUpload className="w-3 h-3 text-purple-700" />
              <span>{pendingCount} Queued</span>
            </button>
          )}

          {/* Hands-Free Voice SOS Active Indicator */}
          {isVoiceDistressActive && (
            <button
              onClick={() => onNavigate('distress-detection')}
              className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-pink-100 text-pink-700 border border-pink-300 animate-pulse hover:bg-pink-200 transition-colors"
              title="Hands-free voice SOS detection is active. Listening for 'SafeSakhi SOS' or 'Help'."
            >
              <Mic className="w-3 h-3 text-pink-600" />
              <span className="hidden sm:inline">Voice SOS Active</span>
            </button>
          )}

          {/* Quick Siren Synthesizer Button */}
          <button
            onClick={toggleSiren}
            title={isSirenPlaying ? 'Silence Emergency Siren' : 'Activate Emergency Siren'}
            className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              isSirenPlaying
                ? 'bg-red-600 text-white border-red-700 animate-bounce shadow-md shadow-red-500/30'
                : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
            }`}
          >
            {isSirenPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isSirenPlaying ? 'Mute Siren' : 'Siren'}</span>
          </button>

          {/* Live GPS badge */}
          {isLiveTrackingActive && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 text-xs font-semibold">
              <Radio className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
              <span>Live GPS</span>
            </div>
          )}

          {/* Quick 1-Tap SOS Header Button */}
          {!activeAlert && (
            <button
              onClick={() => initiateSOS('sos_button')}
              className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl font-black text-xs sm:text-sm shadow-md shadow-red-600/25 flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>SOS</span>
            </button>
          )}

          {/* Switch Role Quick Toggle */}
          <div className="hidden md:flex items-center bg-purple-50 p-0.5 rounded-xl border border-purple-200">
            <button
              onClick={() => {
                loginAsDemoUser();
                onNavigate('dashboard');
              }}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                role === 'user' ? 'bg-purple-700 text-white shadow-xs' : 'text-purple-700 hover:text-purple-900'
              }`}
            >
              User App
            </button>
            <button
              onClick={() => {
                loginAsDemoAdmin();
                onNavigate('admin');
              }}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                role === 'admin' ? 'bg-purple-700 text-white shadow-xs' : 'text-purple-700 hover:text-purple-900'
              }`}
            >
              Admin Desk
            </button>
          </div>

          {/* User Profile / Auth */}
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('profile')}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl hover:bg-purple-50 border border-transparent hover:border-purple-200 transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-full bg-purple-200 text-purple-900 flex items-center justify-center font-bold text-xs overflow-hidden border border-purple-300">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.name.charAt(0)
                  )}
                </div>
                <div className="hidden xl:block">
                  <div className="text-xs font-bold text-slate-800 leading-tight">{user.name}</div>
                  <div className="text-[10px] text-purple-600 capitalize font-medium">{user.role}</div>
                </div>
              </button>

              <button
                onClick={() => {
                  logout();
                  onNavigate('landing');
                }}
                title="Log out"
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('login')}
                className="px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-50 rounded-xl border border-purple-200"
              >
                Sign In
              </button>
              <button
                onClick={() => onNavigate('signup')}
                className="px-3 py-1.5 text-xs font-bold bg-purple-700 text-white hover:bg-purple-800 rounded-xl shadow-xs"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
