import React, { useState } from 'react';
import {
  PhoneCall,
  Shield,
  Heart,
  AlertTriangle,
  Lock,
  Search,
  ExternalLink,
  Info,
} from 'lucide-react';

interface HelplineDirectoryPageProps {
  onNavigate: (page: string) => void;
}

interface HelplineEntry {
  number: string;
  name: string;
  category: 'national' | 'women' | 'cyber' | 'child' | 'medical' | 'mental_health';
  description: string;
  availability: string;
  badge: string;
}

export const HelplineDirectoryPage: React.FC<HelplineDirectoryPageProps> = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const helplines: HelplineEntry[] = [
    {
      number: '112',
      name: 'National Emergency Response Support System (ERSS)',
      category: 'national',
      description: 'Single unified emergency number for Police, Fire, and Ambulance response across all Indian states.',
      availability: '24/7 Toll-Free',
      badge: 'Immediate Dispatch',
    },
    {
      number: '181',
      name: 'Women Helpline (Ministry of WCD)',
      category: 'women',
      description: 'Dedicated 24-hour toll-free helpline providing crisis intervention, shelter referral, and counseling for women.',
      availability: '24/7 Toll-Free',
      badge: 'Women Crisis',
    },
    {
      number: '1091',
      name: 'Women in Distress (Police Special Cell)',
      category: 'women',
      description: 'Direct police response unit for women facing acute physical threats, eve-teasing, harassment, or stalking.',
      availability: '24/7 Police Unit',
      badge: 'Active Patrol',
    },
    {
      number: '1930',
      name: 'National Cyber Crime Reporting Portal',
      category: 'cyber',
      description: 'Immediate action for online harassment, cyberstalking, non-consensual image sharing, and cyber extortion.',
      availability: '24/7 Ministry of Home Affairs',
      badge: 'Cyber Defense',
    },
    {
      number: '1098',
      name: 'Childline Emergency Rescue',
      category: 'child',
      description: 'National 24-hour emergency phone outreach service for children in need of care and protection.',
      availability: '24/7 Toll-Free',
      badge: 'Child Safety',
    },
    {
      number: '102',
      name: 'National Ambulance & Maternal Transport',
      category: 'medical',
      description: 'Emergency ambulance dispatch and safe transfer for pregnant women and trauma medical emergencies.',
      availability: '24/7 Medical Care',
      badge: 'Medical',
    },
    {
      number: '14416',
      name: 'Tele-MANAS Mental Health Support',
      category: 'mental_health',
      description: 'Government mental health helpline offering trauma counseling and emotional distress support in 20 languages.',
      availability: '24/7 Psychological Care',
      badge: 'Emotional Care',
    },
  ];

  const filtered = helplines.filter((item) => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.number.includes(searchQuery) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <PhoneCall className="w-4 h-4 text-emerald-700" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Official Emergency Helpline Directory
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Verified direct-dial numbers for government and emergency law enforcement agencies.
        </p>
      </div>

      {/* Mandatory Supplementary Notice */}
      <div className="p-4 bg-purple-50 border border-purple-200 rounded-3xl text-xs text-purple-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-purple-950 block text-sm mb-0.5">Important Safety Protocol:</strong>
          SafeSakhi is an intelligent companion software that facilitates threat prediction and private guardian
          coordination. SafeSakhi supplements existing emergency systems and <strong>does not replace official helplines</strong>.
          In imminent danger, always dial <strong>112</strong> or <strong>181</strong> directly.
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by number (112, 181...) or keyword..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600"
        >
          <option value="all">All Helplines</option>
          <option value="national">National Unified (112)</option>
          <option value="women">Women Crisis & Distress</option>
          <option value="cyber">Cyber Security</option>
          <option value="child">Childline</option>
          <option value="medical">Medical & Trauma</option>
          <option value="mental_health">Mental Wellness</option>
        </select>
      </div>

      {/* Helplines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div
            key={item.number}
            className="p-5 rounded-3xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                  {item.badge}
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold">{item.availability}</span>
              </div>

              <div className="flex items-center gap-3 mt-1">
                <div className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                  {item.number}
                </div>
              </div>

              <h3 className="font-bold text-sm text-slate-900 mt-1">{item.name}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.description}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100">
              <a
                href={`tel:${item.number}`}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Tap to Call {item.number} Directly</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
