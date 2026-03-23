'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Store, Send, CheckCircle, Shield, ArrowRight, Copy, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface BuyerFinderActionsProps {
  result: string;
  formData: Record<string, string>;
}

export default function BuyerFinderActions({ result, formData }: BuyerFinderActionsProps) {
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);

  // Extract buyer company names from AI result for display
  const buyerMatches = result.match(/\*\*Company:\*\*\s*(.+)/g) || [];
  const buyers = buyerMatches.map(m => m.replace('**Company:** ', '').trim());

  // Extract the draft email if present
  const emailMatch = result.match(/```[\s\S]*?Subject:[\s\S]*?```/);
  const draftEmail = emailMatch ? emailMatch[0].replace(/```/g, '').trim() : null;

  const postToMarketplace = async () => {
    setPosting(true);
    try {
      const res = await fetch('/api/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'SELL',
          product: formData.product || 'Trade Inquiry',
          hsCode: formData.hsCode || '',
          quantity: formData.quantity || 'To be discussed',
          price: '',
          currency: 'USD',
          country: formData.targetMarket || 'Global',
          description: `Looking for buyers for ${formData.product || 'our products'} in ${formData.targetMarket || 'international markets'}. ${formData.quantity ? `Estimated quantity: ${formData.quantity}.` : ''} Open to negotiate terms. Contact me for samples and pricing.`,
        }),
      });

      if (res.ok) {
        setPosted(true);
        toast.success('Posted to Marketplace!');
      } else {
        toast.error('Failed to post. Try again.');
      }
    } catch {
      toast.error('Network error');
    }
    setPosting(false);
  };

  const copyEmail = () => {
    if (draftEmail) {
      navigator.clipboard.writeText(draftEmail);
      toast.success('Email template copied!');
    }
  };

  return (
    <div className="space-y-3">
      {/* Connect with Buyers section */}
      <div className="bg-gradient-to-r from-blue-brand/10 to-saffron/10 border border-blue-brand/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users size={16} className="text-blue-light" />
          <h3 className="text-text-primary text-sm font-bold">Connect with Buyers</h3>
        </div>

        <p className="text-text-secondary text-xs mb-3">
          Found {buyers.length || 'potential'} buyer profiles. Here&apos;s how to connect:
        </p>

        {/* Buyer chips */}
        {buyers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {buyers.map((buyer, i) => (
              <span key={i} className="text-[10px] px-2 py-1 bg-gray-50 border border-border-light rounded-full text-text-primary flex items-center gap-1">
                <Shield size={9} className="text-green-light" />
                {buyer}
              </span>
            ))}
          </div>
        )}

        <div className="space-y-2">
          {/* Post to Marketplace */}
          {posted ? (
            <div className="flex items-center gap-2 bg-green-brand/10 border border-green-light/20 rounded-lg px-3 py-2.5">
              <CheckCircle size={16} className="text-green-light" />
              <div className="flex-1">
                <p className="text-green-light text-xs font-semibold">Posted on Marketplace!</p>
                <p className="text-green-light/60 text-[10px]">Verified buyers can now find and message you</p>
              </div>
              <Link
                href="/marketplace"
                className="text-[10px] text-saffron font-medium flex items-center gap-1 hover:text-saffron-light transition-colors"
              >
                View <ArrowRight size={10} />
              </Link>
            </div>
          ) : (
            <button
              onClick={postToMarketplace}
              disabled={posting}
              className="w-full flex items-center gap-2.5 bg-saffron/10 hover:bg-saffron/15 border border-saffron/20 rounded-lg px-3 py-2.5 transition-all disabled:opacity-50"
            >
              <div className="w-7 h-7 rounded-lg bg-saffron/20 flex items-center justify-center flex-shrink-0">
                <Store size={14} className="text-saffron" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-text-primary text-xs font-semibold">Post on Marketplace</p>
                <p className="text-text-secondary text-[10px]">Let verified buyers find & message you directly</p>
              </div>
              {posting ? (
                <div className="w-4 h-4 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
              ) : (
                <ArrowRight size={14} className="text-saffron" />
              )}
            </button>
          )}

          {/* Copy email template */}
          {draftEmail && (
            <button
              onClick={copyEmail}
              className="w-full flex items-center gap-2.5 bg-gray-50 hover:bg-gray-100 border border-border-light rounded-lg px-3 py-2.5 transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                <Copy size={14} className="text-blue-light" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-text-primary text-xs font-semibold">Copy Email Template</p>
                <p className="text-text-secondary text-[10px]">Use the AI-generated intro email above</p>
              </div>
              <Send size={14} className="text-text-secondary" />
            </button>
          )}

          {/* Browse Marketplace */}
          <Link
            href="/marketplace"
            className="w-full flex items-center gap-2.5 bg-gray-50 hover:bg-gray-100 border border-border-light rounded-lg px-3 py-2.5 transition-all"
          >
            <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
              <MessageCircle size={14} className="text-green-light" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-text-primary text-xs font-semibold">Browse Marketplace</p>
              <p className="text-text-secondary text-[10px]">Chat directly with verified buyers & sellers</p>
            </div>
            <ArrowRight size={14} className="text-text-secondary" />
          </Link>
        </div>
      </div>
    </div>
  );
}
