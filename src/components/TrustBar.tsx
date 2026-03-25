'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Ship,
  BarChart3,
  Landmark,
  Bot,
  Lock,
  Shield,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Trust badge data                                                          */
/* -------------------------------------------------------------------------- */

const trustBadges = [
  { label: 'CHA Partners', Icon: Building2 },
  { label: 'Freight Partners', Icon: Ship },
  { label: 'DGFT Registered', Icon: BarChart3 },
  { label: 'Bank Verified', Icon: Landmark },
  { label: 'Powered by Claude AI', Icon: Bot },
  { label: '256-bit Encrypted', Icon: Lock },
  { label: 'Made in India', Icon: Shield },
];

/* -------------------------------------------------------------------------- */
/*  1. TrustLogosBar                                                          */
/* -------------------------------------------------------------------------- */

export function TrustLogosBar() {
  return (
    <section className="bg-gray-50 border-t border-b border-border-light py-6 overflow-hidden">
      {/* Section label */}
      <p className="text-center uppercase tracking-[0.2em] text-[11px] text-text-secondary/60 mb-5 px-4">
        Trusted by Traders and Partners Across India
      </p>

      {/* Scrolling track */}
      <div className="group relative">
        <div className="flex w-max animate-scroll-x group-hover:[animation-play-state:paused]">
          {/* Render badge set twice for seamless loop */}
          {[0, 1].map((setIndex) => (
            <div key={setIndex} className="flex shrink-0 items-center gap-10 px-6">
              {trustBadges.map((badge, i) => (
                <div
                  key={`${setIndex}-${i}`}
                  className="flex items-center gap-2.5 grayscale opacity-50 transition-all duration-300 hover:grayscale-0 hover:opacity-100 cursor-default select-none"
                >
                  <badge.Icon className="h-4 w-4 text-text-secondary" />
                  <span className="text-[13px] text-text-secondary whitespace-nowrap font-medium">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Inline keyframes for the infinite scroll */}
      <style jsx global>{`
        @keyframes scroll-x {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll-x {
          animation: scroll-x 25s linear infinite;
        }
      `}</style>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. DataSourcesBar                                                         */
/* -------------------------------------------------------------------------- */

const dataSources = [
  { abbr: 'UN Comtrade', full: 'United Nations Trade Statistics' },
  { abbr: 'CBIC', full: 'Central Board of Indirect Taxes & Customs' },
  { abbr: 'DGFT', full: 'Directorate General of Foreign Trade' },
  { abbr: 'RBI', full: 'Reserve Bank of India' },
  { abbr: 'WCO', full: 'World Customs Organization' },
] as const;

export function DataSourcesBar() {
  return (
    <section className="py-12 px-4">
      <p className="text-center uppercase tracking-[0.2em] text-[11px] text-text-secondary/60 mb-6">
        Powered by Official Data Sources
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
        {dataSources.map((source) => (
          <div
            key={source.abbr}
            className="border border-border-light rounded-xl px-6 py-4 text-center bg-white grayscale transition-all duration-300 hover:grayscale-0 hover:border-gray-300 hover:bg-gray-50"
          >
            <p className="text-text-primary font-bold text-lg mb-1">
              {source.abbr}
            </p>
            <p className="text-text-secondary text-[11px] leading-snug">
              {source.full}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. TrustTextBar                                                           */
/* -------------------------------------------------------------------------- */

export function TrustTextBar() {
  return (
    <div className="bg-gray-50 border-y border-border-light py-4">
      <p className="text-center text-xs text-text-secondary/60">
        UN Comtrade Data{' '}
        <span className="mx-1.5">&bull;</span>
        CBIC &amp; DGFT Verified
        <span className="mx-1.5">&bull;</span>
        256-bit Encrypted
        <span className="mx-1.5">&bull;</span>
        Claude AI
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. DemoBanner                                                             */
/* -------------------------------------------------------------------------- */

export function DemoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dismissed = sessionStorage.getItem('demoBannerDismissed');
    if (!dismissed) {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    sessionStorage.setItem('demoBannerDismissed', 'true');
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full bg-gradient-to-r from-saffron/10 to-orange-500/10 border-b border-saffron/20"
        >
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="text-sm text-text-primary text-center flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-saffron flex-shrink-0" />
              <span>NEW: B2B Marketplace — Connect with verified Indian exporters</span>
              <ArrowRight className="h-3.5 w-3.5 flex-shrink-0" />
            </span>

            <Link
              href="/login?callbackUrl=%2Fmarketplace"
              className="inline-flex items-center gap-1.5 rounded-full bg-saffron/20 hover:bg-saffron/30 text-saffron text-xs font-semibold px-3.5 py-1 transition-colors"
            >
              <Sparkles className="h-3 w-3" />
              Explore Marketplace
            </Link>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss demo banner"
              className="ml-2 p-1 rounded-full text-text-secondary/60 hover:text-teal hover:bg-gray-100 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
