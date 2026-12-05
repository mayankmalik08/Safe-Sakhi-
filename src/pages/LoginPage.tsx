import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { Shield, Lock, Mail, Smartphone, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, loginAsDemoUser, loginAsDemoAdmin, isLoading } = useAuth();
  const { showToast } = useSafety();

  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [emailOrPhone, setEmailOrPhone] = useState('priya@safesakhi.org');
  const [password, setPassword] = useState('safesakhi2026');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone) {
      showToast('Please enter your email or phone number.');
      return;
    }

    if (authMode === 'otp' && !otpSent) {
      setOtpSent(true);
      setOtpCode('7829'); // simulated OTP
      showToast('Simulated OTP sent: 7829');
      return;
    }

    const success = await login(emailOrPhone, emailOrPhone.includes('admin') ? 'admin' : 'user');
    if (success) {
      showToast('Welcome back to SafeSakhi!');
      onNavigate(emailOrPhone.includes('admin') ? 'admin' : 'dashboard');
    } else {
      showToast('Invalid credentials. Please try again or use instant demo.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-purple-100">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto mb-3">
            <Shield className="w-7 h-7 text-purple-700" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Welcome to SafeSakhi</h2>
          <p className="text-xs text-slate-500 mt-1">Sign in to access your safety dashboard and live guardian circle</p>
        </div>

        {/* Demo Fast-Login Pills */}
        <div className="mb-6 bg-purple-50 p-3 rounded-2xl border border-purple-200">
          <div className="text-[11px] font-bold text-purple-800 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Instant Demo Access:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                loginAsDemoUser();
                showToast('Logged in as Priya Sharma (User)');
                onNavigate('dashboard');
              }}
              className="py-2 px-2.5 bg-white hover:bg-purple-100 text-purple-900 text-xs font-bold rounded-xl border border-purple-200 text-left transition-colors shadow-xs"
            >
              <div className="font-bold">Priya Sharma</div>
              <div className="text-[10px] text-purple-600 font-normal">Standard User</div>
            </button>

            <button
              type="button"
              onClick={() => {
                loginAsDemoAdmin();
                showToast('Logged in as Safety Officer (Admin)');
                onNavigate('admin');
              }}
              className="py-2 px-2.5 bg-white hover:bg-purple-100 text-purple-900 text-xs font-bold rounded-xl border border-purple-200 text-left transition-colors shadow-xs"
            >
              <div className="font-bold">Safety Officer</div>
              <div className="text-[10px] text-purple-600 font-normal">Admin Desk</div>
            </button>
          </div>
        </div>

        {/* Auth Mode Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthMode('password');
              setOtpSent(false);
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              authMode === 'password' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Password Login
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('otp')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              authMode === 'otp' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            OTP Phone Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {authMode === 'password' ? 'Email or Mobile Number' : 'Registered Mobile Number'}
            </label>
            <div className="relative">
              {authMode === 'password' ? (
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              ) : (
                <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              )}
              <input
                type={authMode === 'password' ? 'text' : 'tel'}
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder={authMode === 'password' ? 'priya@safesakhi.org' : '+91 98765 43210'}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
          </div>

          {authMode === 'password' ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotPasswordOpen(true)}
                  className="text-xs text-purple-700 font-semibold hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  required
                />
              </div>
            </div>
          ) : (
            otpSent && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enter 4-Digit OTP (Pre-filled: 7829)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="7829"
                  className="w-full text-center tracking-widest text-lg font-bold py-2 bg-slate-50 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600"
                  required
                />
              </div>
            )
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-sm shadow-md shadow-purple-700/25 flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span>{authMode === 'otp' && !otpSent ? 'Send Verification OTP' : 'Sign In Securely'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <button
            onClick={() => onNavigate('signup')}
            className="text-purple-700 font-bold hover:underline"
          >
            Register New Profile
          </button>
        </div>

        {/* Forgot password dialog */}
        {forgotPasswordOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
              <h3 className="font-bold text-lg text-slate-900">Reset Password</h3>
              <p className="text-xs text-slate-600 mt-1">
                Enter your registered email address and we will dispatch a secure reset link.
              </p>
              <input
                type="email"
                placeholder="priya@safesakhi.org"
                defaultValue={emailOrPhone}
                className="w-full mt-3 px-3 py-2 border rounded-xl text-sm"
              />
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setForgotPasswordOpen(false);
                    showToast('Password reset link sent to your email.');
                  }}
                  className="flex-1 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
                >
                  Send Reset Link
                </button>
                <button
                  onClick={() => setForgotPasswordOpen(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
