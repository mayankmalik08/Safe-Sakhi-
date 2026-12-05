import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSafety } from '../context/SafetyContext';
import { dbService } from '../services/db';
import { TrustedContact } from '../types';
import {
  Users,
  UserPlus,
  Trash2,
  Edit2,
  CheckCircle2,
  PhoneCall,
  MessageSquare,
  Send,
  AlertCircle,
  X,
  Sparkles,
} from 'lucide-react';

interface TrustedContactsPageProps {
  onNavigate: (page: string) => void;
}

export const TrustedContactsPage: React.FC<TrustedContactsPageProps> = () => {
  const { user } = useAuth();
  const { showToast } = useSafety();

  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState<TrustedContact['relationship']>('Parent');
  const [priority, setPriority] = useState(1);
  const [notifyViaSms, setNotifyViaSms] = useState(true);
  const [notifyViaWhatsapp, setNotifyViaWhatsapp] = useState(true);
  const [notifyViaCall, setNotifyViaCall] = useState(false);

  const loadContacts = async () => {
    if (!user) return;
    const list = await dbService.getTrustedContacts(user.id);
    setContacts(list);
  };

  useEffect(() => {
    loadContacts();
  }, [user]);

  const handleOpenAdd = () => {
    if (contacts.length >= 5) {
      showToast('Maximum 5 emergency contacts allowed in your SOS circle.');
      return;
    }
    setEditingId(null);
    setName('');
    setPhone('');
    setRelationship('Parent');
    setPriority(contacts.length + 1);
    setNotifyViaSms(true);
    setNotifyViaWhatsapp(true);
    setNotifyViaCall(false);
    setModalOpen(true);
  };

  const handleOpenEdit = (c: TrustedContact) => {
    setEditingId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setRelationship(c.relationship);
    setPriority(c.priority);
    setNotifyViaSms(c.notifyViaSms);
    setNotifyViaWhatsapp(c.notifyViaWhatsapp);
    setNotifyViaCall(c.notifyViaCall);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!name.trim()) {
      showToast('Please enter contact name.');
      return;
    }

    if (!phone.trim() || phone.length < 8) {
      showToast('Please enter a valid telephone number.');
      return;
    }

    if (editingId) {
      await dbService.updateTrustedContact(editingId, {
        name,
        phone,
        relationship,
        priority: Number(priority),
        notifyViaSms,
        notifyViaWhatsapp,
        notifyViaCall,
      });
      showToast('✓ Contact updated successfully.');
    } else {
      await dbService.addTrustedContact({
        userId: user.id,
        name,
        phone,
        relationship,
        priority: Number(priority),
        isVerified: true,
        notifyViaSms,
        notifyViaWhatsapp,
        notifyViaCall,
      });
      showToast('✓ New trusted SOS contact added.');
    }

    setModalOpen(false);
    await loadContacts();
  };

  const handleDelete = async (id: string) => {
    await dbService.deleteTrustedContact(id);
    showToast('Contact removed from emergency circle.');
    await loadContacts();
  };

  const handleSendTestAlert = (c: TrustedContact) => {
    showToast(`📲 Simulated test SMS & WhatsApp ping sent to ${c.name} (${c.phone}). Status: Delivered.`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <Users className="w-4 h-4 text-rose-700" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Trusted SOS Circle ({contacts.length}/5)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure up to 5 prioritized guardians who receive instant emergency coordinates upon SOS trigger.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          disabled={contacts.length >= 5}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-transform active:scale-95 ${
            contacts.length >= 5
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-purple-700 hover:bg-purple-800 text-white shadow-purple-700/20'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Contact</span>
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-purple-900">
        <Sparkles className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Priority Routing:</strong> During an emergency, contacts with Priority 1 receive an automated voice call
          first, followed by WhatsApp and SMS live GPS tracking broadcast to all {contacts.length} guardians concurrently.
        </div>
      </div>

      {/* Contacts List */}
      <div className="space-y-3">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="p-5 rounded-3xl bg-white border border-purple-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-100 to-rose-100 text-purple-900 font-black text-base flex items-center justify-center shrink-0 border border-purple-200 shadow-xs">
                #{contact.priority}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-slate-900">{contact.name}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                    {contact.relationship}
                  </span>
                  {contact.isVerified && (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-mono mt-1">{contact.phone}</div>

                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                  <span className={contact.notifyViaWhatsapp ? 'text-emerald-700 font-medium' : 'text-slate-300'}>
                    ✓ WhatsApp
                  </span>
                  <span className={contact.notifyViaSms ? 'text-purple-700 font-medium' : 'text-slate-300'}>
                    ✓ SMS
                  </span>
                  <span className={contact.notifyViaCall ? 'text-blue-700 font-medium' : 'text-slate-300'}>
                    {contact.notifyViaCall ? '✓ Auto-Call' : '○ Call disabled'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                onClick={() => handleSendTestAlert(contact)}
                className="px-3 py-1.5 bg-slate-50 hover:bg-purple-50 text-purple-700 border border-slate-200 hover:border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                title="Send simulated test notification"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Test Alert</span>
              </button>

              <button
                onClick={() => handleOpenEdit(contact)}
                className="p-2 text-slate-400 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-colors"
                title="Edit contact"
              >
                <Edit2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleDelete(contact.id)}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                title="Delete contact"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {contacts.length === 0 && (
          <div className="p-8 text-center bg-white rounded-3xl border border-purple-100 text-slate-500 space-y-3">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-700 text-base">No Emergency Contacts Registered</h4>
            <p className="text-xs max-w-sm mx-auto">
              Please register at least one primary guardian to ensure automatic coordinate sharing during distress.
            </p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold"
            >
              Add First Contact
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Contact Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h3 className="font-black text-lg text-slate-900">
                {editingId ? 'Edit Emergency Contact' : 'Add Emergency Guardian'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sunita Sharma"
                  className="w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Phone (with country code)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 11111"
                  className="w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Relationship</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Partner">Partner</option>
                    <option value="Friend">Friend</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Colleague">Colleague</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Priority Order</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value={1}>1 (First Responding)</option>
                    <option value={2}>2 (Second)</option>
                    <option value={3}>3 (Third)</option>
                    <option value={4}>4 (Fourth)</option>
                    <option value={5}>5 (Fifth)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="block text-xs font-bold text-slate-700">Notification Channels:</span>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyViaWhatsapp}
                    onChange={(e) => setNotifyViaWhatsapp(e.target.checked)}
                    className="rounded text-purple-700"
                  />
                  <span>Dispatch WhatsApp tracking message</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyViaSms}
                    onChange={(e) => setNotifyViaSms(e.target.checked)}
                    className="rounded text-purple-700"
                  />
                  <span>Dispatch SMS alert with GPS coordinate link</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyViaCall}
                    onChange={(e) => setNotifyViaCall(e.target.checked)}
                    className="rounded text-purple-700"
                  />
                  <span>Place automated phone call on priority 1</span>
                </label>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-md"
                >
                  Save Guardian
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
