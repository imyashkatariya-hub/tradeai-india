'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { MessageCircle, X, Mail, Clock } from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919000000000';
const WHATSAPP_URL =
  `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20TradeAI%2C%20I%20need%20help%20with...`;
const SESSION_KEY = 'chatWidgetSeen';
const AUTO_OPEN_DELAY = 30_000; // 30 seconds

// --- Animation variants ---

const fabVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
      delay: 0.5,
    },
  },
};

const popupVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 340,
      damping: 28,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.96,
    transition: { duration: 0.2 },
  },
};

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const optionContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.15,
    },
  },
};

const optionItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 0.61, 0.36, 1] },
  },
};

const badgeVariants: Variants = {
  hidden: { scale: 0 },
  visible: {
    scale: 1,
    transition: { type: 'spring', stiffness: 500, damping: 15, delay: 1.2 },
  },
  exit: { scale: 0, transition: { duration: 0.15 } },
};

// --- Option buttons data ---

interface ChatOption {
  emoji: string;
  label: string;
  action: 'whatsapp' | 'tradeguide' | 'email' | 'faq';
}

const chatOptions: ChatOption[] = [
  { emoji: '\uD83D\uDCAC', label: 'Chat on WhatsApp', action: 'whatsapp' },
  { emoji: '\uD83E\uDD16', label: 'Ask TradeGuide AI', action: 'tradeguide' },
  { emoji: '\uD83D\uDCE7', label: 'Email Us', action: 'email' },
  { emoji: '\u2753', label: 'Read FAQ', action: 'faq' },
];

// --- Reduced motion hook ---

function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return prefersReduced;
}

// --- Component ---

export default function ChatWidget() {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [showBadge, setShowBadge] = useState(true);
  const [mounted, setMounted] = useState(false);

  const popupRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const autoOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mark mounted for client-only rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-open logic: only on homepage, only for first-time visitors
  useEffect(() => {
    if (!mounted) return;

    const isHomepage = pathname === '/' || pathname === '';
    const hasSeenChat = sessionStorage.getItem(SESSION_KEY) === 'true';

    if (isHomepage && !hasSeenChat) {
      autoOpenTimerRef.current = setTimeout(() => {
        setIsOpen(true);
        setShowBadge(false);
        sessionStorage.setItem(SESSION_KEY, 'true');
      }, AUTO_OPEN_DELAY);
    }

    return () => {
      if (autoOpenTimerRef.current) {
        clearTimeout(autoOpenTimerRef.current);
      }
    };
  }, [mounted, pathname]);

  // Close popup on click outside
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        popupRef.current &&
        !popupRef.current.contains(target) &&
        fabRef.current &&
        !fabRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    // Delay to avoid closing immediately on the click that opens it
    const timeout = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false);
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const handleFabClick = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) {
        // Opening: dismiss badge and mark as seen
        setShowBadge(false);
        sessionStorage.setItem(SESSION_KEY, 'true');
        if (autoOpenTimerRef.current) {
          clearTimeout(autoOpenTimerRef.current);
        }
      }
      return !prev;
    });
  }, []);

  const handleOptionClick = useCallback(
    (action: ChatOption['action']) => {
      switch (action) {
        case 'whatsapp':
          window.open(WHATSAPP_URL, '_blank', 'noopener,noreferrer');
          break;
        case 'email':
          window.open('mailto:hello@tradeai.in');
          break;
        // tradeguide and faq are handled via Link — no JS action needed
        default:
          break;
      }
      setIsOpen(false);
    },
    [],
  );

  // Don't render anything on the server
  if (!mounted) return null;

  // Decide whether to reduce animations
  const animate = !prefersReducedMotion;

  return (
    <>
      {/* ===== FAB Button ===== */}
      <motion.button
        ref={fabRef}
        variants={animate ? fabVariants : undefined}
        initial={animate ? 'hidden' : undefined}
        animate={animate ? 'visible' : undefined}
        whileHover={animate ? { scale: 1.1 } : undefined}
        whileTap={animate ? { scale: 0.95 } : undefined}
        onClick={handleFabClick}
        aria-label={isOpen ? 'Close support chat' : 'Open support chat'}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 w-12 h-12 md:w-[52px] md:h-[52px] rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        style={{
          backgroundColor: '#25D366',
          boxShadow: isOpen
            ? '0 4px 16px rgba(37, 211, 102, 0.6)'
            : '0 4px 12px rgba(37, 211, 102, 0.4)',
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X size={22} className="text-white" />
            </motion.span>
          ) : (
            <motion.span
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <MessageCircle size={22} className="text-white" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Notification Badge */}
        <AnimatePresence>
          {showBadge && !isOpen && (
            <motion.span
              variants={animate ? badgeVariants : undefined}
              initial={animate ? 'hidden' : undefined}
              animate={animate ? 'visible' : undefined}
              exit="exit"
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white pointer-events-none"
            >
              1
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* ===== Mobile Backdrop ===== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={animate ? backdropVariants : undefined}
            initial={animate ? 'hidden' : undefined}
            animate={animate ? 'visible' : undefined}
            exit={animate ? 'exit' : undefined}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* ===== Popup ===== */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={popupRef}
            variants={animate ? popupVariants : undefined}
            initial={animate ? 'hidden' : undefined}
            animate={animate ? 'visible' : undefined}
            exit={animate ? 'exit' : undefined}
            role="dialog"
            aria-label="TradeAI Support"
            className={[
              'fixed z-50 bg-white border border-border-light overflow-hidden',
              // Desktop: positioned above FAB
              'md:bottom-[92px] md:right-6 md:w-[340px] md:rounded-2xl',
              // Mobile: bottom sheet style
              'bottom-0 left-0 right-0 md:left-auto rounded-t-2xl md:rounded-b-2xl',
              'max-h-[60vh] md:max-h-none',
            ].join(' ')}
            style={{
              boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* --- Header --- */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-light bg-white">
              <span className="font-heading font-bold text-text-primary text-sm flex items-center gap-2">
                <Image src="/icons/3d/tradeguide-bot.png" alt="Support" width={20} height={20} className="object-contain" />
                TradeAI Support
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-text-secondary hover:text-teal p-1 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Close chat popup"
              >
                <X size={16} />
              </button>
            </div>

            {/* --- Body --- */}
            <div className="px-5 py-5">
              {/* Greeting */}
              <div className="mb-5">
                <p className="text-text-primary text-lg font-heading font-bold leading-snug">
                  Namaste! <span aria-hidden="true">&#x1F64F;</span>
                </p>
                <p className="text-text-secondary text-sm mt-1">
                  How can we help you today?
                </p>
                <p className="text-text-secondary text-sm mt-0.5">
                  &#x0939;&#x092E; &#x0906;&#x092A;&#x0915;&#x0940; &#x0915;&#x0948;&#x0938;&#x0947; &#x092E;&#x0926;&#x0926; &#x0915;&#x0930; &#x0938;&#x0915;&#x0924;&#x0947; &#x0939;&#x0948;&#x0902;?
                </p>
              </div>

              {/* Option Buttons */}
              <motion.div
                variants={animate ? optionContainerVariants : undefined}
                initial={animate ? 'hidden' : undefined}
                animate={animate ? 'visible' : undefined}
                className="flex flex-col gap-2.5"
              >
                {chatOptions.map((option) => {
                  // For tradeguide and faq, render as Link
                  if (option.action === 'tradeguide') {
                    return (
                      <motion.div
                        key={option.action}
                        variants={animate ? optionItemVariants : undefined}
                      >
                        <Link
                          href="/tradeguide"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border-light bg-gray-50 hover:bg-gray-100 hover:border-saffron/30 text-text-primary text-sm font-medium transition-all group"
                        >
                          <span
                            className="flex-shrink-0 w-8 h-8 rounded-lg bg-saffron/10 flex items-center justify-center group-hover:bg-saffron/20 transition-colors"
                            aria-hidden="true"
                          >
                            <Image src="/icons/3d/chat-bot.png" alt="Bot" width={24} height={24} className="object-contain" />
                          </span>
                          <span>{option.emoji} {option.label}</span>
                        </Link>
                      </motion.div>
                    );
                  }

                  if (option.action === 'faq') {
                    return (
                      <motion.div
                        key={option.action}
                        variants={animate ? optionItemVariants : undefined}
                      >
                        <Link
                          href="/faq"
                          onClick={() => setIsOpen(false)}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border-light bg-gray-50 hover:bg-gray-100 hover:border-saffron/30 text-text-primary text-sm font-medium transition-all group"
                        >
                          <span
                            className="flex-shrink-0 w-8 h-8 rounded-lg bg-saffron/10 flex items-center justify-center group-hover:bg-saffron/20 transition-colors"
                            aria-hidden="true"
                          >
                            <Image src="/icons/3d/chat-help.png" alt="Help" width={20} height={20} className="object-contain" />
                          </span>
                          <span>{option.emoji} {option.label}</span>
                        </Link>
                      </motion.div>
                    );
                  }

                  // whatsapp and email: plain buttons
                  const iconSrc = option.action === 'whatsapp' ? '/icons/3d/messages-chat.png' : '/icons/3d/contact-email.png';

                  return (
                    <motion.div
                      key={option.action}
                      variants={animate ? optionItemVariants : undefined}
                    >
                      <button
                        onClick={() => handleOptionClick(option.action)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border-light bg-gray-50 hover:bg-gray-100 hover:border-saffron/30 text-text-primary text-sm font-medium transition-all cursor-pointer group text-left"
                      >
                        <span
                          className="flex-shrink-0 w-8 h-8 rounded-lg bg-saffron/10 flex items-center justify-center group-hover:bg-saffron/20 transition-colors"
                          aria-hidden="true"
                        >
                          <Image src={iconSrc} alt={option.label} width={20} height={20} className="object-contain" />
                        </span>
                        <span>{option.emoji} {option.label}</span>
                      </button>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* --- Footer --- */}
            <div className="px-5 py-3 border-t border-border-light bg-gray-50">
              <div className="flex items-center gap-4 text-text-secondary text-xs">
                <span className="flex items-center gap-1">
                  <Clock size={12} className="text-saffron/70" />
                  Mon-Sat, 9AM-6PM IST
                </span>
                <span className="text-border-light">|</span>
                <span>Avg response: &lt;30 minutes</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
