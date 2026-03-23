'use client';

import { Moon } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

export default function SettingsPage() {
  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <Image src="/icons/3d/settings-gear.png" alt="Settings" width={36} height={36} className="object-contain" />
        <div>
          <h1 className="font-heading font-bold text-2xl text-text-primary">Settings</h1>
          <p className="text-text-secondary text-sm">Customize your experience</p>
        </div>
      </div>

      {/* Language */}
      <div className="dash-card rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-text-primary mb-4 flex items-center gap-2">
          <Image src="/icons/3d/fta-globe.png" alt="Language" width={24} height={24} className="object-contain" /> Language Preference
        </h2>
        <div className="flex gap-3">
          {[
            { value: 'en', label: 'English' },
            { value: 'hi', label: 'Hindi (\u0939\u093F\u0902\u0926\u0940)' },
            { value: 'both', label: 'Bilingual' },
          ].map(lang => (
            <button
              key={lang.value}
              onClick={() => setLanguage(lang.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                language === lang.value ? 'bg-saffron/10 text-saffron border border-saffron/20' : 'bg-gray-50 text-text-secondary border border-border-light hover:bg-gray-100'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="dash-card rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-text-primary mb-4 flex items-center gap-2">
          <Image src="/icons/3d/settings-bell.png" alt="Notifications" width={24} height={24} className="object-contain" /> Notifications
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-primary text-sm font-medium">Email Notifications</p>
            <p className="text-text-secondary text-xs">Receive updates about new features and trade alerts</p>
          </div>
          <button
            onClick={() => setNotifications(!notifications)}
            className={`w-12 h-6 rounded-full transition-all relative ${notifications ? 'bg-saffron' : 'bg-gray-300'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${notifications ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>
      </div>

      {/* Theme */}
      <div className="dash-card rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-text-primary mb-4 flex items-center gap-2">
          <Moon size={18} /> Appearance
        </h2>
        <p className="text-text-secondary text-sm">Light theme is enabled for a clean, professional trading experience.</p>
      </div>
    </div>
  );
}
