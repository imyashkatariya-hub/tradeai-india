'use client';

import { useState } from 'react';

interface DataSourceBadgeProps {
  variant: 'mini' | 'standard' | 'banner' | 'inline' | 'pdf';
  year?: number;
  showTooltip?: boolean;
  className?: string;
}

const TOOLTIP_TEXT =
  'UN Comtrade is the official international trade statistics database maintained by the United Nations Statistics Division. Data represents official customs declarations submitted by 200+ member countries. This is the same data used by the World Bank, IMF, and WTO.';

export function DataSourceBadge({
  variant,
  year = 2023,
  showTooltip = true,
  className = '',
}: DataSourceBadgeProps) {
  const [tipVisible, setTipVisible] = useState(false);

  const tooltip = showTooltip ? (
    <div
      className={`absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 rounded-lg shadow-xl border p-3 text-xs leading-relaxed pointer-events-none transition-opacity duration-200 ${
        tipVisible ? 'opacity-100' : 'opacity-0'
      } bg-white border-border-light text-text-secondary`}
    >
      {TOOLTIP_TEXT}
    </div>
  ) : null;

  const handlers = showTooltip
    ? {
        onMouseEnter: () => setTipVisible(true),
        onMouseLeave: () => setTipVisible(false),
      }
    : {};

  /* ── Mini badge ── */
  if (variant === 'mini') {
    return (
      <span
        {...handlers}
        className={`relative inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border border-teal/20 bg-teal/5 text-teal-dark ${className}`}
      >
        {tooltip}
        <span className="text-xs">📊</span> UN Comtrade &bull; {year} Data
      </span>
    );
  }

  /* ── Standard badge ── */
  if (variant === 'standard') {
    return (
      <div
        {...handlers}
        className={`relative inline-flex flex-col rounded-lg px-3.5 py-2 border border-teal/20 bg-teal/5 border-l-[3px] border-l-teal ${className}`}
      >
        {tooltip}
        <span className="text-xs font-semibold text-teal-dark flex items-center gap-1.5">
          🌐 Data Source: UN Comtrade
        </span>
        <span className="text-[11px] text-teal/80">
          Official United Nations Statistics &bull; {year}
        </span>
      </div>
    );
  }

  /* ── Full trust banner ── */
  if (variant === 'banner') {
    return (
      <div
        {...handlers}
        className={`relative rounded-xl border p-5 bg-white border-border-light shadow-sm ${className}`}
      >
        {tooltip}
        <p className="text-sm font-semibold text-text-primary flex items-center gap-1.5 mb-3">
          <span className="text-teal">✓</span> Powered by UN Comtrade Official Database
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-text-secondary">
          <span>🌍 200+ Countries</span>
          <span>📅 Since 1962</span>
          <span className="flex items-center gap-1"><span className="text-teal">✓</span> Used by World Bank, IMF, WTO</span>
          <span className="flex items-center gap-1"><span className="text-teal">✓</span> Official customs data</span>
        </div>
      </div>
    );
  }

  /* ── Inline citation ── */
  if (variant === 'inline') {
    return (
      <span
        {...handlers}
        className={`relative cursor-help text-[10px] align-super text-teal font-medium ${className}`}
        title={`Source: UN Comtrade ${year}`}
      >
        {tooltip}
        ¹
      </span>
    );
  }

  /* ── PDF header badge (render-only, no interactivity) ── */
  return (
    <div className={`text-center border-b border-border-light pb-2 mb-4 ${className}`}>
      <p className="text-xs font-semibold text-text-primary">
        Data Source: United Nations Comtrade Database
      </p>
      <p className="text-[10px] text-text-secondary">
        comtradeapi.un.org | Official UN Trade Statistics | {year}
      </p>
    </div>
  );
}

/* ── Enterprise-grade data sources section ── */
const sources = [
  { name: 'UN Comtrade', desc: 'United Nations' },
  { name: 'CBIC India', desc: 'Customs & Excise' },
  { name: 'DGFT', desc: 'Foreign Trade' },
  { name: 'WTO', desc: 'World Trade Org' },
  { name: 'RBI', desc: 'Reserve Bank' },
  { name: 'ICEGATE', desc: 'Indian Customs' },
  { name: 'OFAC', desc: 'US Sanctions' },
  { name: 'EU Sanctions', desc: 'European Union' },
];

export function EnterpriseDataSources({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-border-light bg-white p-6 md:p-8 ${className}`}>
      <p className="text-center text-sm font-semibold text-text-primary mb-1">
        🏛️ Enterprise-Grade Data Sources
      </p>
      <p className="text-center text-xs text-text-secondary mb-5">
        All tools powered by official government and international organization data
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {sources.map((s) => (
          <span
            key={s.name}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border border-border-light bg-content-bg text-text-primary"
          >
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Data disclaimer box ── */
export function DataDisclaimer({ year = 2023, className = '' }: { year?: number; className?: string }) {
  return (
    <div className={`rounded-lg border border-border-light bg-content-bg p-4 text-[13px] text-text-secondary ${className}`}>
      <p className="font-semibold text-text-primary mb-2 flex items-center gap-1.5">
        📋 About This Data
      </p>
      <p className="mb-2">
        All trade statistics are sourced from UN Comtrade, the official international merchandise trade
        statistics database of the United Nations.
      </p>
      <ul className="list-disc list-inside space-y-1 text-xs">
        <li>Data represents official customs declarations</li>
        <li>Figures are in USD thousands</li>
        <li>Annual data for year {year}</li>
        <li>Updated when UN releases new data</li>
      </ul>
      <a
        href="https://comtradeapi.un.org"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 mt-2 text-xs text-teal hover:underline"
      >
        🔗 Learn more: comtradeapi.un.org
      </a>
    </div>
  );
}

/* ── Trusted data trio for landing page ── */
export function TrustedDataTrio({ className = '' }: { className?: string }) {
  const items = [
    {
      emoji: '🌐',
      title: 'UN Comtrade',
      desc: 'International trade data used by 200+ countries worldwide',
    },
    {
      emoji: '🏛️',
      title: 'Indian Government APIs',
      desc: 'Direct integration with CBIC, DGFT, and ICEGATE portals',
    },
    {
      emoji: '🤖',
      title: 'Claude AI by Anthropic',
      desc: "Powered by world's most trusted AI assistant",
    },
  ];

  return (
    <div className={className}>
      <p className="text-center font-heading text-xl md:text-2xl font-bold text-text-primary mb-8">
        Trusted data. Trusted platform.
      </p>
      <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
        {items.map((item) => (
          <div key={item.title} className="text-center">
            <span className="text-3xl block mb-2">{item.emoji}</span>
            <p className="font-semibold text-text-primary text-sm">{item.title}</p>
            <p className="text-text-secondary text-xs mt-1">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
