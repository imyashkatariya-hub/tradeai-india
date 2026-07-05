'use client';

import { useState } from 'react';

export interface ToolTab {
  id: string;
  label: string;
  node: React.ReactNode;
}

/**
 * Hosts several tools under one page as tabs. Only the active tab is mounted,
 * so heavy tool components (and their AI calls) never run in the background.
 * Used to consolidate related tools into a single workspace.
 */
export default function ToolTabs({ tabs, initialTab }: { tabs: ToolTab[]; initialTab?: string }) {
  const [active, setActive] = useState(initialTab && tabs.some(t => t.id === initialTab) ? initialTab : tabs[0]?.id);
  const current = tabs.find(t => t.id === active) ?? tabs[0];

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-4 md:-mx-6 px-4 md:px-6 bg-white/90 backdrop-blur border-b border-[#E5E7EB] mb-6">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((t) => {
            const on = t.id === current?.id;
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`relative whitespace-nowrap px-4 py-3 text-[14px] font-medium transition-colors ${
                  on ? 'text-[#1565C0]' : 'text-[#6B7280] hover:text-[#1A1A1A]'
                }`}
              >
                {t.label}
                {on && <span className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-[#1565C0]" />}
              </button>
            );
          })}
        </div>
      </div>
      <div>{current?.node}</div>
    </div>
  );
}
