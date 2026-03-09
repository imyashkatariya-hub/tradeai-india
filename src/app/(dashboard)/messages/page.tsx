'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, ArrowLeft, Shield, Building2, CheckCircle, Clock, Inbox } from 'lucide-react';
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
  NONE: { label: 'Unverified', color: 'text-gray-text bg-white/5' },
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
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-brand to-blue-light flex items-center justify-center">
          <MessageSquare size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl text-white-off">Messages</h1>
          <p className="text-gray-text text-sm">Chat with verified trade partners</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Conversations List */}
        <div className={`bg-white/[0.03] border border-white/8 rounded-2xl overflow-hidden flex flex-col ${selectedPartner ? 'hidden md:flex' : 'flex'}`}>
          <div className="px-4 py-3 border-b border-white/8">
            <h2 className="text-white-off text-sm font-semibold">Conversations</h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-6 h-6 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Inbox size={40} className="text-gray-text/30 mx-auto mb-3" />
                <p className="text-gray-text text-sm">No messages yet</p>
                <p className="text-gray-text/50 text-xs mt-1">Contact a buyer or seller from the Marketplace to start chatting!</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {conversations.map((convo) => {
                  const badge = kycBadge[convo.partner_kyc] || kycBadge.NONE;
                  const isSelected = selectedPartner === convo.partner_id;

                  return (
                    <button
                      key={convo.partner_id}
                      onClick={() => setSelectedPartner(convo.partner_id)}
                      className={`w-full px-4 py-3 text-left transition-all hover:bg-white/[0.04] ${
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
                              <span className="text-white-off text-sm font-medium truncate">{convo.partner_name}</span>
                              {(convo.partner_kyc === 'BUSINESS' || convo.partner_kyc === 'PREMIUM' || convo.partner_kyc === 'ELITE') && (
                                <Shield size={12} className="text-green-light flex-shrink-0" />
                              )}
                            </div>
                            <span className="text-gray-text/50 text-[10px] flex-shrink-0">{formatTime(convo.created_at)}</span>
                          </div>
                          {convo.partner_company && (
                            <p className="text-gray-text/60 text-xs truncate">{convo.partner_company}</p>
                          )}
                          <p className="text-gray-text text-xs truncate mt-0.5">{convo.content}</p>
                          {convo.listing_product && (
                            <span className="text-saffron/60 text-[10px] mt-0.5 inline-block">Re: {convo.listing_product}</span>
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
        <div className={`md:col-span-2 bg-white/[0.03] border border-white/8 rounded-2xl overflow-hidden flex flex-col ${!selectedPartner ? 'hidden md:flex' : 'flex'}`}>
          {selectedPartner && selectedConvo ? (
            <>
              {/* Chat Header */}
              <div className="px-4 py-3 border-b border-white/8 flex items-center gap-3">
                <button
                  onClick={() => setSelectedPartner(null)}
                  className="md:hidden text-gray-text hover:text-white-off p-1 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-saffron/30 to-saffron-light/30 flex items-center justify-center text-xs font-bold text-saffron flex-shrink-0">
                  {selectedConvo.partner_name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white-off text-sm font-semibold">{selectedConvo.partner_name}</span>
                    {selectedConvo.partner_kyc && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${(kycBadge[selectedConvo.partner_kyc] || kycBadge.NONE).color}`}>
                        {(kycBadge[selectedConvo.partner_kyc] || kycBadge.NONE).label}
                      </span>
                    )}
                  </div>
                  {selectedConvo.partner_company && (
                    <p className="text-gray-text text-xs flex items-center gap-1">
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
                          : 'bg-white/[0.06] border border-white/8 rounded-bl-md'
                      }`}>
                        {msg.subject && (
                          <p className={`text-[10px] font-semibold mb-1 ${isMine ? 'text-saffron/70' : 'text-blue-light/70'}`}>
                            {msg.subject}
                          </p>
                        )}
                        <p className="text-white-off text-sm leading-relaxed">{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${isMine ? 'text-saffron/40' : 'text-gray-text/40'}`}>
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="px-4 py-3 border-t border-white/8">
                <div className="flex gap-2">
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Type your message..."
                    className="flex-1 bg-navy border border-white/10 rounded-xl px-4 py-2.5 text-white-off text-sm placeholder:text-gray-text/40 focus:outline-none focus:border-blue-brand/50 transition-all"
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
                className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4"
              >
                <MessageSquare size={28} className="text-gray-text/40" />
              </motion.div>
              <h3 className="font-heading font-bold text-lg text-white-off mb-1">Select a conversation</h3>
              <p className="text-gray-text text-sm">Choose a conversation from the left or contact a buyer/seller from the Marketplace</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
