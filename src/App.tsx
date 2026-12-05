import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SafetyProvider, useSafety } from './context/SafetyContext';
import { Header } from './components/common/Header';
import { Navigation } from './components/common/Navigation';
import { SOSCountdownModal } from './components/common/SOSCountdownModal';
import { AreYouSafeModal } from './components/common/AreYouSafeModal';
import { Toast } from './components/common/Toast';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';

// 15 Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { UserDashboard } from './pages/UserDashboard';
import { SafetyMapPage } from './pages/SafetyMapPage';
import { SafeRoutePage } from './pages/SafeRoutePage';
import { EmergencySosPage } from './pages/EmergencySosPage';
import { TrustedContactsPage } from './pages/TrustedContactsPage';
import { IncidentReportPage } from './pages/IncidentReportPage';
import { CommunitySafetyPage } from './pages/CommunitySafetyPage';
import { HelplineDirectoryPage } from './pages/HelplineDirectoryPage';
import { SafetyCheckinPage } from './pages/SafetyCheckinPage';
import { DistressDetectionPage } from './pages/DistressDetectionPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function MainAppShell() {
  const { user, role, isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  // Sync hash routing and URL parameters
  useEffect(() => {
    const handleHash = () => {
      const rawHash = window.location.hash.replace('#', '').trim();
      const hash = rawHash.split('?')[0];
      const queryStr = window.location.search || (rawHash.includes('?') ? '?' + rawHash.split('?')[1] : '');
      const params = new URLSearchParams(queryStr);

      if (params.get('autostart') === '1') {
        localStorage.setItem('safesakhi_onboarding_completed', 'true');
        setShowOnboarding(false);
      }

      if (hash) {
        setCurrentPage(hash);
      } else if (!isAuthenticated) {
        setCurrentPage('landing');
      } else if (role === 'admin') {
        setCurrentPage('admin');
      } else {
        setCurrentPage('dashboard');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [isAuthenticated, role]);

  // Check onboarding on initial visit
  useEffect(() => {
    const hasCompleted = localStorage.getItem('safesakhi_onboarding_completed');
    const isAutostart = window.location.search.includes('autostart=1') || window.location.hash.includes('autostart=1');
    if (!hasCompleted && !isAutostart) {
      setShowOnboarding(true);
    }
  }, []);

  const navigateTo = (page: string) => {
    setCurrentPage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={navigateTo} />;
      case 'login':
        return <LoginPage onNavigate={navigateTo} />;
      case 'signup':
        return <SignUpPage onNavigate={navigateTo} onOpenOnboarding={() => setShowOnboarding(true)} />;
      case 'dashboard':
        return <UserDashboard onNavigate={navigateTo} onOpenOnboarding={() => setShowOnboarding(true)} />;
      case 'map':
        return <SafetyMapPage onNavigate={navigateTo} />;
      case 'safe-route':
        return <SafeRoutePage onNavigate={navigateTo} />;
      case 'sos':
        return <EmergencySosPage onNavigate={navigateTo} />;
      case 'contacts':
        return <TrustedContactsPage onNavigate={navigateTo} />;
      case 'incident-report':
        return <IncidentReportPage onNavigate={navigateTo} />;
      case 'community':
        return <CommunitySafetyPage onNavigate={navigateTo} />;
      case 'helpline':
        return <HelplineDirectoryPage onNavigate={navigateTo} />;
      case 'checkin':
        return <SafetyCheckinPage onNavigate={navigateTo} />;
      case 'distress-detection':
        return <DistressDetectionPage onNavigate={navigateTo} />;
      case 'profile':
        return <ProfilePage onNavigate={navigateTo} onOpenOnboarding={() => setShowOnboarding(true)} />;
      case 'admin':
        return <AdminDashboardPage onNavigate={navigateTo} />;
      default:
        return <UserDashboard onNavigate={navigateTo} onOpenOnboarding={() => setShowOnboarding(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800 selection:bg-purple-200 selection:text-purple-900">
      {/* Global Top Header */}
      <Header currentPage={currentPage} onNavigate={navigateTo} />

      {/* Global Navigation Bar */}
      <Navigation currentPage={currentPage} onNavigate={navigateTo} />

      {/* Main View Area */}
      <main className="flex-1 w-full">{renderActivePage()}</main>

      {/* Global Modals & Overlays */}
      <SOSCountdownModal />
      <AreYouSafeModal />
      <Toast />

      {/* Onboarding Wizard Modal */}
      {showOnboarding && (
        <OnboardingWizard
          onComplete={() => setShowOnboarding(false)}
          onSkip={() => {
            localStorage.setItem('safesakhi_onboarding_completed', 'true');
            setShowOnboarding(false);
          }}
        />
      )}

      {/* Responsive Footer */}
      <footer className="hidden md:block bg-white border-t border-purple-100 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">SafeSakhi AI Safety System</span>
            <span>• "Predict Risk • Detect Distress • Respond Instantly"</span>
          </div>
          <div className="flex items-center gap-4 text-purple-700 font-semibold">
            <button onClick={() => navigateTo('helpline')} className="hover:underline">
              Emergency Helplines (112 / 181)
            </button>
            <button onClick={() => setShowOnboarding(true)} className="hover:underline">
              Device Permissions
            </button>
            <button onClick={() => navigateTo('admin')} className="hover:underline">
              Admin Desk
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { SyncProvider } from './context/SyncContext';

export default function App() {
  return (
    <AuthProvider>
      <SafetyProvider>
        <SyncProvider>
          <MainAppShell />
        </SyncProvider>
      </SafetyProvider>
    </AuthProvider>
  );
}
