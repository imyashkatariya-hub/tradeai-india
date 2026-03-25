'use client';

import { useState } from 'react';

interface VerifiedDataPointProps {
  value: string;
  label: string;
  source?: string;
  className?: string;
}

export function VerifiedDataPoint({
  value,
  label,
  source = 'UN Comtrade 2023',
  className = '',
}: VerifiedDataPointProps) {
  const [tipVisible, setTipVisible] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <p className="font-heading font-bold text-lg text-gray-900 dark:text-gray-100">
        {value}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <span
        className="inline-flex items-center gap-0.5 text-[10px] text-green-600 dark:text-green-400 font-medium cursor-help mt-0.5"
        onMouseEnter={() => setTipVisible(true)}
        onMouseLeave={() => setTipVisible(false)}
      >
        ✓ {source}
        {tipVisible && (
          <span className="absolute z-50 bottom-full left-0 mb-1 w-48 rounded-md shadow-lg border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 p-2 text-[10px] text-gray-600 dark:text-gray-300 pointer-events-none">
            Verified official UN trade data
          </span>
        )}
      </span>
    </div>
  );
}
