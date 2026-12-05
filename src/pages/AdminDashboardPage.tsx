import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { dbService } from '../services/db';
import { IncidentReport, EmergencyAlert, UserProfile, RiskZone } from '../types';
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Activity,
  Layers,
  MapPin,
  TrendingUp,
  Filter,
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigate: (page: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { user, role, loginAsDemoUser } = useAuth();
  const { showToast } = useSafety();

  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [riskZones, setRiskZones] = useState<RiskZone[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'moderation' | 'alerts' | 'users'>('overview');

  const loadData = async () => {
    const incs = await dbService.getIncidents();
    const alts = await dbService.getEmergencyAlerts();
    const usrs = await dbService.getAllUsers();
    const rzs = dbService.getRiskZones();
    setIncidents(incs);
    setAlerts(alts);
    setUsers(usrs);
    setRiskZones(rzs);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateIncidentStatus = async (id: string, status: IncidentReport['status']) => {
    await dbService.updateIncidentStatus(id, status);
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
    showToast(`Report status updated to: ${status.toUpperCase()}`);
  };

  const handleResolveAlert = async (id: string) => {
    await dbService.updateEmergencyAlert(id, {
      status: 'resolved',
      resolvedAt: new Date().toISOString(),
      resolvedReason: 'Marked resolved by central admin dispatcher.',
    });
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'resolved' } : a))
    );
    showToast('Emergency alert resolved.');
  };

  const activeAlertsCount = alerts.filter((a) => a.status === 'active').length;

  // Category breakdown
  const categoryCounts: Record<string, number> = {};
  incidents.forEach((i) => {
    categoryCounts[i.category] = (categoryCounts[i.category] || 0) + 1;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
              SafeSakhi Central Command Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Admin & Threat Analytics Desk</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time emergency incident monitoring, community threat moderation, and risk zone governance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              loginAsDemoUser();
              onNavigate('dashboard');
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors"
          >
            ← Switch to User App View
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Citizens</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{users.length + 1240}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">↑ +18% this week</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active SOS Dispatches</span>
            <ShieldAlert className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-600">{activeAlertsCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {activeAlertsCount > 0 ? 'Urgent attention required' : 'No active distress calls'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Reports</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{incidents.length + 86}</div>
          <div className="text-[11px] text-purple-600 font-semibold mt-1">94% community verified</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Monitored Risk Zones</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{riskZones.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">2 high risk • 1 caution</div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-purple-100 pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Threat Analytics & Curves' },
          { id: 'moderation', label: `Community Moderation (${incidents.length})` },
          { id: 'alerts', label: `SOS Incident Queue (${alerts.length})` },
          { id: 'users', label: `User Registry (${users.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-purple-50 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview & Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Distribution Chart */}
            <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
              <h3 className="font-black text-base text-slate-900 mb-1">Threat Type Distribution</h3>
              <p className="text-xs text-slate-500 mb-4">Breakdown of crowdsourced reports by category:</p>

              <div className="space-y-3">
                {Object.entries(categoryCounts).map(([cat, count]) => {
                  const percent = Math.round((count / incidents.length) * 100) || 20;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span className="capitalize">{cat.replace('_', ' ')}</span>
                        <span>{count} reports ({percent}%)</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Time of Day Risk Curve */}
            <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
              <h3 className="font-black text-base text-slate-900 mb-1">Hourly Risk Curve (24h Pattern)</h3>
              <p className="text-xs text-slate-500 mb-4">Aggregated danger probability distribution over 24 hours:</p>

              <div className="grid grid-cols-6 gap-2 text-center pt-2">
                {[
                  { time: '00:00', risk: 85, color: 'bg-red-500' },
                  { time: '04:00', risk: 75, color: 'bg-red-400' },
                  { time: '08:00', risk: 20, color: 'bg-emerald-400' },
                  { time: '12:00', risk: 15, color: 'bg-emerald-400' },
                  { time: '16:00', risk: 30, color: 'bg-amber-400' },
                  { time: '20:00', risk: 70, color: 'bg-red-400' },
                ].map((slot) => (
                  <div key={slot.time} className="flex flex-col items-center gap-1.5">
                    <div className="w-full bg-slate-100 h-28 rounded-xl flex items-end p-1">
                      <div
                        className={`w-full rounded-lg ${slot.color}`}
                        style={{ height: `${slot.risk}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-600">{slot.time}</span>
                    <span className="text-[10px] font-semibold text-slate-400">{slot.risk}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Community Moderation */}
      {activeTab === 'moderation' && (
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-base text-slate-900">Community Incident Moderation Queue</h3>
              <p className="text-xs text-slate-500">Review, verify, or dismiss safety reports submitted by users.</p>
            </div>
          </div>

          <div className="space-y-3">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                      {inc.category.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Status: <strong className="uppercase text-slate-700">{inc.status}</strong>
                    </span>
                    <span className="text-xs text-slate-400">👍 {inc.upvotes} upvotes</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{inc.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{inc.description}</p>
                  <p className="text-[11px] text-purple-700 font-medium">📍 {inc.locationName}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleUpdateIncidentStatus(inc.id, 'verified')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => handleUpdateIncidentStatus(inc.id, 'resolved')}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={() => handleUpdateIncidentStatus(inc.id, 'dismissed')}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: SOS Incident Queue */}
      {activeTab === 'alerts' && (
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
          <h3 className="font-black text-base text-slate-900">Live & Historical Emergency Events</h3>

          <div className="space-y-3">
            {alerts.map((alt) => (
              <div
                key={alt.id}
                className={`p-4 rounded-2xl border ${
                  alt.status === 'active'
                    ? 'bg-red-50/70 border-red-300'
                    : 'bg-slate-50 border-slate-200'
                } flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        alt.status === 'active' ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {alt.status}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-800">#{alt.id}</span>
                    <span className="text-xs text-slate-500 font-medium">Trigger: {alt.triggerType}</span>
                  </div>

                  <h4 className="font-bold text-sm text-slate-900 mt-1">
                    Caller: {alt.userName} ({alt.userPhone})
                  </h4>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    📍 {alt.latitude.toFixed(5)}, {alt.longitude.toFixed(5)} — {alt.locationAddress}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Triggered: {new Date(alt.timestamp).toLocaleString()} • Contacts Notified: {alt.notifiedContactsCount}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {alt.status === 'active' && (
                    <button
                      onClick={() => handleResolveAlert(alt.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                    >
                      Mark Resolved
                    </button>
                  )}
                  <a
                    href={alt.shareableTrackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-bold border border-purple-200"
                  >
                    Tracking URL
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: User Registry */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
          <h3 className="font-black text-base text-slate-900">Registered Citizen & Dispatcher Directory</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Permissions</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900">{u.name}</td>
                    <td className="p-3">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-600">{u.phone}</td>
                    <td className="p-3 text-[11px] text-slate-500">
                      GPS: {u.permissions.location ? '✓' : '✗'}, Mic: {u.permissions.microphone ? '✓' : '✗'}
                    </td>
                    <td className="p-3">
                      <span className="text-emerald-700 font-semibold">Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
