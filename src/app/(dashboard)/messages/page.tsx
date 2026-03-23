'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Shield, Building2, CheckCircle, Clock } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';

interface Conversation {
  id: string;
  partner_id: string;
  partner_name: string;
  partner_company: string;
  partner_kyc: string;
  content: string;
  subject: string;
  listing_product: string;
  created_at: string;
  is_read: number;
  sender_id: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  subject: string;
  sender_name: string;
  sender_company: string;
  created_at: string;
}

const kycBadge: Record<string, { label: string; color: string }> = {
  NONE: { label: 'Unverified', color: 'text-gray-400 bg-gray-50' },
  BASIC: { label: 'Basic', color: 'text-blue-light bg-blue-brand/10' },
  BUSINESS: { label: 'Verified', color: 'text-green-light bg-green-brand/10' },
  PREMIUM: { label: 'Trusted', color: 'text-gold bg-gold/10' },
  ELITE: { label: 'Elite', color: 'text-saffron bg-saffron/10' },
};

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedPartner) {
      fetchMessages(selectedPartner);
    }
  }, [selectedPartner]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/messages');
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch {
      toast.error('Failed to load conversations');
    }
    setLoading(false);
  };

  const fetchMessages = async (partnerId: string) => {
    try {
      const res = await fetch(`/api/messages?partnerId=${partnerId}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      toast.error('Failed to load messages');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedPartner) return;

    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: selectedPartner,
          content: newMessage.trim(),
        }),
      });

      if (res.ok) {
        setNewMessage('');
        fetchMessages(selectedPartner);
        fetchConversations();
      } else {
        toast.error('Failed to send');
      }
    } catch {
      toast.error('Network error');
    }
    setSending(false);
  };

  const selectedConvo = conversations.find(c => c.partner_id === selectedPartner);

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Image src="/icons/3d/messages-chat.png" alt="Messages" width={36} height={36} className="object-contain" />
        <div>
          <h1 className="font-heading font-bold text-2xl text-text-primary">Messages</h1>
          <p className="text-text-secondary text-sm">Chat with verified trade partners</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Conversations List */}
        <div className={`dash-card rounded-2xl overflow-hidden flex flex-col ${selectedPartner ? 'hidden md:flex' : 'flex'}`}>
          <div className="px-4 py-3 border-b border-border-light">
            <h2 className="text-text-primary text-sm font-semibold">Conversations</h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-6 h-6 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Image src="/icons/3d/messages-inbox.png" alt="No messages" width={64} height={64} className="object-contain mx-auto mb-3" />
                <p className="text-text-secondary text-sm">No messages yet</p>
                <p className="text-gray-400 text-xs mt-1">Contact a buyer or seller from the Marketplace to start chatting!</p>
              </div>
            ) : (
              <div className="divide-y divide-border-light">
                {conversations.map((convo) => {
                  const badge = kycBadge[convo.partner_kyc] || kycBadge.NONE;
                  const isSelected = selectedPartner === convo.partner_id;

                  return (
                    <button
                      key={convo.partner_id}
                      onClick={() => setSelectedPartner(convo.partner_id)}
                      className={`w-full px-4 py-3 text-left transition-all hover:bg-gray-100 ${
                        isSelected ? 'bg-saffron/5 border-l-2 border-l-saffron' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-saffron/30 to-saffron-light/30 flex items-center justify-center text-xs font-bold text-saffron flex-shrink-0 mt-0.5">
                          {convo.partner_name[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-text-primary text-sm font-medium truncate">{convo.partner_name}</span>
                              {(convo.partner_kyc === 'BUSINESS' || convo.partner_kyc === 'PREMIUM' || convo.partner_kyc === 'ELITE') && (
                                <Shield size={12} className="text-green-light flex-shrink-0" />
                              )}
                            </div>
                            <span className="text-gray-400 text-[10px] flex-shrink-0">{formatTime(convo.created_at)}</span>
                          </div>
                          {convo.partner_company && (
                            <p className="text-gray-400 text-xs truncate">{convo.partner_company}</p>
                          )}
                          <p className="text-text-secondary text-xs truncate mt-0.5">{convo.content}</p>
                          {convo.listing_product && (
                            <span className="text-teal/60 text-[10px] mt-0.5 inline-block">Re: {convo.listing_product}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`md:col-span-2 dash-card rounded-2xl overflow-hidden flex flex-col ${!selectedPartner ? 'hidden md:flex' : 'flex'}`}>
          {selectedPartner && selectedConvo ? (
            <>
              {/* Chat Header */}
              <div className="px-4 py-3 border-b border-border-light flex items-center gap-3">
                <button
                  onClick={() => setSelectedPartner(null)}
                  className="md:hidden text-text-secondary hover:text-teal p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-saffron/30 to-saffron-light/30 flex items-center justify-center text-xs font-bold text-saffron flex-shrink-0">
                  {selectedConvo.partner_name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-text-primary text-sm font-semibold">{selectedConvo.partner_name}</span>
                    {selectedConvo.partner_kyc && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${(kycBadge[selectedConvo.partner_kyc] || kycBadge.NONE).color}`}>
                        {(kycBadge[selectedConvo.partner_kyc] || kycBadge.NONE).label}
                      </span>
                    )}
                  </div>
                  {selectedConvo.partner_company && (
                    <p className="text-text-secondary text-xs flex items-center gap-1">
                      <Building2 size={10} /> {selectedConvo.partner_company}
                    </p>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.map((msg) => {
                  const isMine = msg.sender_id !== selectedPartner;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                        isMine
                          ? 'bg-saffron/10 border border-saffron/20 rounded-br-md'
                          : 'bg-gray-100 border border-border-light rounded-bl-md'
                      }`}>
                        {msg.subject && (
                          <p className={`text-[10px] font-semibold mb-1 ${isMine ? 'text-saffron/70' : 'text-blue-light/70'}`}>
                            {msg.subject}
                          </p>
                        )}
                        <p className="text-text-primary text-sm leading-relaxed">{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${isMine ? 'text-saffron/40' : 'text-gray-400'}`}>
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="px-4 py-3 border-t border-border-light">
                <div className="flex gap-2">
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Type your message..."
                    className="flex-1 bg-white border border-border-light rounded-xl px-4 py-2.5 text-text-primary text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50 transition-all"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={sending || !newMessage.trim()}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron to-saffron-light text-white font-medium text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-saffron/20"
                  >
                    {sending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4"
              >
                <Image src="/icons/3d/messages-chat.png" alt="Messages" width={28} height={28} className="object-contain" />
              </motion.div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-1">Select a conversation</h3>
              <p className="text-text-secondary text-sm">Choose a conversation from the left or contact a buyer/seller from the Marketplace</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
