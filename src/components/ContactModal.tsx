'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X, Send, CheckCircle, Building2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiver: {
    id: string;
    name: string;
    company?: string;
    kycStatus?: string;
    country?: string;
  };
  listing?: {
    id: string;
    product: string;
    type?: string;
  };
  prefilledMessage?: string;
}

const kycBadgeMap: Record<string, { label: string; color: string; icon: boolean }> = {
  NONE: { label: 'Unverified', color: 'text-text-secondary bg-gray-50', icon: false },
  BASIC: { label: 'Basic KYC', color: 'text-blue-light bg-blue-brand/10', icon: false },
  BUSINESS: { label: 'Verified', color: 'text-green-light bg-green-brand/10', icon: true },
  PREMIUM: { label: 'Trusted', color: 'text-gold bg-gold/10', icon: true },
  ELITE: { label: 'Elite', color: 'text-saffron bg-saffron/10', icon: true },
};

export default function ContactModal({ isOpen, onClose, receiver, listing, prefilledMessage }: ContactModalProps) {
  const [subject, setSubject] = useState(
    listing ? `Inquiry about ${listing.product}` : ''
  );
  const [message, setMessage] = useState(prefilledMessage || '');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const badge = kycBadgeMap[receiver.kycStatus || 'NONE'] || kycBadgeMap.NONE;

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error('Please write a message');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: receiver.id,
          content: message.trim(),
          subject: subject.trim() || undefined,
          listingId: listing?.id || undefined,
        }),
      });

      if (res.ok) {
        setSent(true);
        toast.success('Message sent!');
        setTimeout(() => {
          onClose();
          setSent(false);
          setMessage('');
          setSubject('');
        }, 1500);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to send message');
      }
    } catch {
      toast.error('Network error. Try again.');
    }
    setSending(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className="relative bg-white border border-border-light rounded-2xl w-full max-w-md overflow-hidden shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-light">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-brand to-blue-light flex items-center justify-center">
                  <Image src="/icons/3d/contact-email.png" alt="Contact" width={32} height={32} className="object-contain" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-text-primary text-base">Send Message</h2>
                  <p className="text-text-secondary text-xs">Contact this trade partner</p>
                </div>
              </div>
              <button onClick={onClose} className="text-text-secondary hover:text-teal p-1 rounded-lg hover:bg-gray-50 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Sent success state */}
            {sent ? (
              <div className="px-5 py-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="w-16 h-16 rounded-full bg-green-brand/10 flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle size={32} className="text-green-light" />
                </motion.div>
                <h3 className="font-heading font-bold text-text-primary text-lg">Message Sent!</h3>
                <p className="text-text-secondary text-sm mt-1">They'll see your message in their inbox</p>
              </div>
            ) : (
              <>
                {/* Receiver Info */}
                <div className="px-5 py-3 bg-gray-50 border-b border-border-light">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-saffron/30 to-saffron-light/30 flex items-center justify-center text-sm font-bold text-saffron">
                      {receiver.name[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-text-primary text-sm font-semibold truncate">{receiver.name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${badge.color}`}>
                          {badge.icon && <Image src="/icons/3d/compliance-shield.png" alt="Verified" width={20} height={20} className="object-contain inline" />}
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        {receiver.company && (
                          <span className="text-text-secondary text-xs flex items-center gap-1">
                            <Building2 size={10} /> {receiver.company}
                          </span>
                        )}
                        {receiver.country && (
                          <span className="text-text-secondary text-xs flex items-center gap-1">
                            <MapPin size={10} /> {receiver.country}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {listing && (
                    <div className="mt-2 px-3 py-1.5 bg-saffron/5 border border-saffron/10 rounded-lg">
                      <p className="text-saffron text-xs">
                        Re: <span className="font-semibold">{listing.product}</span>
                        {listing.type && <span className="text-saffron/60"> ({listing.type === 'BUY' ? 'Buyer' : 'Seller'})</span>}
                      </p>
                    </div>
                  )}
                </div>

                {/* Form */}
                <div className="px-5 py-4 space-y-3">
                  <div>
                    <label className="text-text-primary text-xs font-medium block mb-1">Subject</label>
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Inquiry about Basmati Rice export"
                      className="w-full bg-gray-50 border border-border-light rounded-xl px-3.5 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/40 focus:outline-none focus:border-blue-brand/50 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-text-primary text-xs font-medium block mb-1">Message</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Introduce yourself and your trade requirements..."
                      className="w-full bg-gray-50 border border-border-light rounded-xl px-3.5 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/40 focus:outline-none focus:border-blue-brand/50 transition-all min-h-[120px] resize-y"
                      required
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="px-5 py-4 border-t border-border-light flex gap-3">
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary border border-border-light hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSend}
                    disabled={sending || !message.trim()}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-saffron to-saffron-light text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-saffron/20"
                  >
                    {sending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send size={14} /> Send Message
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
