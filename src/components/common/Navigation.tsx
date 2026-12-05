import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSafety } from '../../context/SafetyContext';
import {
  LayoutDashboard,
  MapPin,
  Route,
  ShieldAlert,
  Users,
  AlertTriangle,
  HeartHandshake,
  PhoneCall,
  Timer,
  Mic,
  UserCheck,
  ShieldCheck,
  MoreHorizontal,
  X,
} from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const { role } = useAuth();
  const { initiateSOS } = useSafety();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Safety Map', icon: MapPin },
    { id: 'safe-route', label: 'Safe Route', icon: Route },
    { id: 'sos', label: 'Emergency SOS', icon: ShieldAlert, highlight: true },
    { id: 'contacts', label: 'SOS Contacts', icon: Users },
    { id: 'distress-detection', label: 'AI Distress', icon: Mic },
    { id: 'checkin', label: 'Check-in Timer', icon: Timer },
    { id: 'incident-report', label: 'Report Incident', icon: AlertTriangle },
    { id: 'community', label: 'Community', icon: HeartHandshake },
    { id: 'helpline', label: 'Helplines', icon: PhoneCall },
    { id: 'profile', label: 'Profile', icon: UserCheck },
  ];

  if (role === 'admin') {
    mainNavItems.push({ id: 'admin', label: 'Admin Command', icon: ShieldCheck, highlight: false });
  }

  return (
    <>
      {/* Desktop Secondary Navigation Bar */}
      <nav className="hidden md:block bg-white border-b border-purple-100 shadow-xs sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center space-x-1 py-1.5 overflow-x-auto scrollbar-none">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? item.highlight
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'bg-purple-700 text-white shadow-xs'
                      : item.highlight
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-purple-100 py-1.5 px-3 z-40 shadow-lg flex items-center justify-around">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold ${
            currentPage === 'dashboard' ? 'text-purple-700' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => onNavigate('map')}
          className={`flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold ${
            currentPage === 'map' ? 'text-purple-700' : 'text-slate-500'
          }`}
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span>Map</span>
        </button>

        {/* Central Floating SOS Trigger */}
        <div className="-mt-5 relative">
          <button
            onClick={() => {
              onNavigate('sos');
              initiateSOS('sos_button');
            }}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-red-600 to-rose-600 text-white flex flex-col items-center justify-center shadow-lg shadow-red-600/40 border-4 border-white active:scale-90 transition-transform"
          >
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-tighter -mt-0.5">SOS</span>
          </button>
        </div>

        <button
          onClick={() => onNavigate('safe-route')}
          className={`flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold ${
            currentPage === 'safe-route' ? 'text-purple-700' : 'text-slate-500'
          }`}
        >
          <Route className="w-5 h-5 mb-0.5" />
          <span>Route</span>
        </button>

        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold text-slate-500 hover:text-purple-700"
        >
          <MoreHorizontal className="w-5 h-5 mb-0.5" />
          <span>More</span>
        </button>
      </div>

      {/* Mobile "More" Drawer Modal */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl p-5 shadow-2xl max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100 mb-4">
              <h3 className="font-bold text-slate-900 text-base">All SafeSakhi Services</h3>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-left border transition-all ${
                      isActive
                        ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold'
                        : 'bg-white border-slate-100 text-slate-700 font-medium hover:bg-slate-50'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-purple-100 text-purple-700 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
