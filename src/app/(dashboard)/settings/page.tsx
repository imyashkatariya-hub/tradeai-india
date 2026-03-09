'use client';

import { Settings, Globe, Bell, Moon } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center">
          <Settings size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl text-white-off">Settings</h1>
          <p className="text-gray-text text-sm">Customize your experience</p>
        </div>
      </div>

      {/* Language */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <Globe size={18} /> Language Preference
        </h2>
        <div className="flex gap-3">
          {[
            { value: 'en', label: 'English' },
            { value: 'hi', label: 'Hindi (हिंदी)' },
            { value: 'both', label: 'Bilingual' },
          ].map(lang => (
            <button
              key={lang.value}
              onClick={() => setLanguage(lang.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                language === lang.value ? 'bg-saffron/10 text-saffron border border-saffron/20' : 'bg-white/[0.03] text-gray-text border border-white/8 hover:bg-white/[0.06]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <Bell size={18} /> Notifications
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white-off text-sm font-medium">Email Notifications</p>
            <p className="text-gray-text text-xs">Receive updates about new features and trade alerts</p>
          </div>
          <button
            onClick={() => setNotifications(!notifications)}
            className={`w-12 h-6 rounded-full transition-all relative ${notifications ? 'bg-saffron' : 'bg-white/10'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${notifications ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>
      </div>

      {/* Theme */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <Moon size={18} /> Appearance
        </h2>
        <p className="text-gray-text text-sm">Dark mode is enabled by default for a professional trading experience.</p>
      </div>
    </div>
  );
}
