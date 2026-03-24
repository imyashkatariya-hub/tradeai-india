'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Sparkles, CheckCircle, AlertTriangle, Zap, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AiMeta {
  model?: string;
  category?: string;
  confidence?: number | null;
  verified?: boolean;
  issues?: string[];
  sources?: string[];
  responseTimeMs?: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  meta?: AiMeta;
}

const quickActions = [
  { label: 'Export cotton garments', query: 'I want to export cotton garments to USA. Guide me through the process.' },
  { label: 'Import electronics', query: 'I want to import electronics from China. What steps should I follow?' },
  { label: 'Hindi mein baat karein', query: 'Mujhe spices export karna hai Dubai ko. Kaise shuru karun?' },
  { label: 'First time exporter', query: 'I am a first time exporter. I have GST but no IEC. What should I do first?' },
];

export default function TradeGuidePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [multiModelMode, setMultiModelMode] = useState(true);
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chat history on mount
  useEffect(() => {
    fetch('/api/chat')
      .then(r => r.json())
      .then(data => {
        if (data.messages?.length) {
          setMessages(data.messages.map((m: Record<string, string>) => ({
            id: m.id,
            role: m.role,
            content: m.content,
          })));
        }
      })
      .catch(() => {});
    // Fetch usage
    fetch('/api/ai/usage')
      .then(r => r.json())
      .then(data => {
        if (data.queriesUsed !== undefined) {
          setUsage({ used: data.queriesUsed, limit: data.queriesLimit });
        }
      })
      .catch(() => {});
  }, []);

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: msg,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
    };

    setMessages(prev => [...prev, assistantMessage]);

    // Multi-model pipeline mode
    if (multiModelMode) {
      try {
        const res = await fetch('/api/ai/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: msg }),
        });

        if (!res.ok) {
          let errText = 'Something went wrong. Please try again.';
          try {
            const err = await res.json();
            errText = err.error || errText;
          } catch {
            if (res.status === 401) errText = 'Please sign in to use TradeGuide.';
            else if (res.status === 429) errText = 'Query limit reached. Upgrade for more.';
          }
          setMessages(prev => prev.map(m =>
            m.id === assistantMessage.id ? { ...m, content: errText } : m
          ));
          setLoading(false);
          return;
        }

        const data = await res.json();
        setMessages(prev => prev.map(m =>
          m.id === assistantMessage.id ? {
            ...m,
            content: data.answer,
            meta: {
              model: data.model,
              category: data.category,
              confidence: data.confidence,
              verified: data.verified,
              issues: data.issues,
              sources: data.sources,
              responseTimeMs: data.responseTimeMs,
            },
          } : m
        ));

        // Update usage
        if (data.usage) {
          setUsage({ used: data.usage.queriesUsed, limit: data.usage.queriesLimit });
        }
      } catch {
        setMessages(prev => prev.map(m =>
          m.id === assistantMessage.id
            ? { ...m, content: 'Network error. Please check your connection and try again.' }
            : m
        ));
      }

      setLoading(false);
      inputRef.current?.focus();
      return;
    }

    // Streaming mode (classic single-model)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      });

      if (!res.ok) {
        let errText = 'Something went wrong. Please try again.';
        try {
          const err = await res.json();
          errText = err.error || errText;
        } catch {
          if (res.status === 401) errText = 'Please sign in to use TradeGuide.';
          else if (res.status === 429) errText = 'Query limit reached. Upgrade your plan for more queries.';
          else if (res.status === 503) errText = 'AI service is temporarily unavailable. Please try again later.';
        }
        setMessages(prev => prev.map(m =>
          m.id === assistantMessage.id ? { ...m, content: errText } : m
        ));
        setLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.error) {
                  setMessages(prev => prev.map(m =>
                    m.id === assistantMessage.id
                      ? { ...m, content: m.content + (m.content ? '\n\n' : '') + parsed.error }
                      : m
                  ));
                } else if (parsed.text) {
                  setMessages(prev => prev.map(m =>
                    m.id === assistantMessage.id
                      ? { ...m, content: m.content + parsed.text }
                      : m
                  ));
                }
              } catch {
                // skip malformed chunks
              }
            }
          }
        }
      }
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === assistantMessage.id
          ? { ...m, content: 'Network error. Please check your connection and try again.' }
          : m
      ));
    }

    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
          >
            <Image src="/icons/3d/tradeguide-bot.png" alt="TradeGuide AI" width={36} height={36} className="object-contain" />
          </motion.div>
          <div>
            <h1 className="font-heading font-bold text-xl text-text-primary">TradeGuide AI</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-light rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
              <p className="text-text-secondary text-xs">Online — Hindi & English</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Usage counter */}
          {usage && usage.limit < 999999 && (
            <span className="text-[10px] text-text-secondary bg-gray-50 border border-border-light px-2 py-1 rounded-full">
              {usage.used}/{usage.limit} queries
            </span>
          )}

          {/* Multi-model toggle */}
          <button
            onClick={() => setMultiModelMode(!multiModelMode)}
            className={`flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1 rounded-full border transition-all ${
              multiModelMode
                ? 'bg-teal/10 text-teal border-teal/20'
                : 'bg-gray-50 text-text-secondary border-border-light'
            }`}
            title={multiModelMode ? 'Multi-model: Routes to best AI model + Gemini verification' : 'Classic: Single-model streaming'}
          >
            <Zap size={10} />
            {multiModelMode ? 'Multi-AI' : 'Classic'}
          </button>

          <AnimatePresence>
            {messages.length > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={clearChat}
                className="text-text-secondary hover:text-red-400 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Clear chat"
              >
                <Trash2 size={18} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto dash-card rounded-2xl p-4 space-y-3">
        <AnimatePresence>
          {messages.length === 0 && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center h-full text-center py-12"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl bg-saffron/10 flex items-center justify-center mb-4"
              >
                <Sparkles size={28} className="text-saffron" />
              </motion.div>
              <h2 className="font-heading font-bold text-xl text-text-primary mb-2">Welcome to TradeGuide!</h2>
              <p className="text-text-secondary text-sm max-w-md mb-8">
                Tell me what you want to export or import. I will guide you through every step — from registration to payment. In Hindi or English.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {quickActions.map((action, i) => (
                  <motion.button
                    key={action.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(action.query)}
                    className="text-left dash-card rounded-xl p-3 text-sm"
                  >
                    <span className="text-text-primary font-medium">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              message.role === 'user'
                ? 'bg-blue-brand/15 text-blue-light rounded-br-sm border border-blue-brand/20'
                : 'bg-gray-50 text-text-primary rounded-bl-sm border border-border-light'
            }`}>
              {message.role === 'assistant' && !message.content && loading && (
                <div className="flex items-center gap-2 py-1">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 bg-saffron rounded-full"
                        animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="prose-chat text-sm space-y-2">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ children }) => <h2 className="text-base font-bold text-text-primary mt-4 mb-2 pb-1 border-b border-border-light">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-sm font-semibold text-teal mt-3 mb-1.5">{children}</h3>,
                    p: ({ children }) => <p className="mb-2 leading-relaxed text-text-secondary">{children}</p>,
                    strong: ({ children }) => <strong className="text-text-primary font-semibold">{children}</strong>,
                    ul: ({ children }) => <ul className="list-disc ml-5 mb-2 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal ml-5 mb-2 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-sm text-text-secondary leading-relaxed pl-1">{children}</li>,
                    a: ({ href, children }) => <a href={href} className="text-teal underline hover:text-teal-dark" target="_blank" rel="noopener noreferrer">{children}</a>,
                    code: ({ children }) => <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs text-saffron font-mono">{children}</code>,
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-3 rounded-xl border border-border-light bg-gray-50">
                        <table className="w-full text-xs border-collapse min-w-[300px]">{children}</table>
                      </div>
                    ),
                    thead: ({ children }) => <thead className="bg-gray-100 border-b border-border-light">{children}</thead>,
                    tbody: ({ children }) => <tbody className="divide-y divide-border-light">{children}</tbody>,
                    tr: ({ children }) => <tr className="hover:bg-gray-50 transition-colors">{children}</tr>,
                    th: ({ children }) => <th className="text-left px-3 py-2 text-text-primary font-semibold text-xs uppercase tracking-wider whitespace-nowrap">{children}</th>,
                    td: ({ children }) => <td className="px-3 py-2 text-text-secondary text-xs leading-relaxed">{children}</td>,
                    hr: () => <hr className="border-border-light my-3" />,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>

              {/* Multi-model metadata badges */}
              {message.role === 'assistant' && message.meta && message.content && (
                <div className="mt-2.5 pt-2 border-t border-border-light/50 flex flex-wrap gap-1.5">
                  {/* Confidence badge */}
                  {message.meta.confidence !== null && message.meta.confidence !== undefined && (
                    <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      message.meta.confidence >= 80
                        ? 'bg-green-brand/10 text-green-light border border-green-light/20'
                        : message.meta.confidence >= 60
                        ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {message.meta.confidence}% confidence
                    </span>
                  )}

                  {/* Verified badge */}
                  {message.meta.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-teal/10 text-teal border border-teal/20 font-medium">
                      <CheckCircle size={10} /> Verified by Gemini
                    </span>
                  )}

                  {/* Model tag */}
                  {message.meta.model && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-brand/10 text-blue-light border border-blue-brand/20">
                      <Zap size={9} /> {message.meta.model.replace('claude-', '').replace('perplexity-', '')}
                    </span>
                  )}

                  {/* Category */}
                  {message.meta.category && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-50 text-text-secondary border border-border-light">
                      {message.meta.category.replace('_', ' ').toLowerCase()}
                    </span>
                  )}

                  {/* Response time */}
                  {message.meta.responseTimeMs && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-50 text-gray-400 border border-border-light">
                      {(message.meta.responseTimeMs / 1000).toFixed(1)}s
                    </span>
                  )}

                  {/* Issues warning */}
                  {message.meta.issues && message.meta.issues.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20">
                      <AlertTriangle size={10} /> {message.meta.issues.length} issue{message.meta.issues.length > 1 ? 's' : ''} flagged
                    </span>
                  )}
                </div>
              )}

              {/* Source links */}
              {message.role === 'assistant' && message.meta?.sources && message.meta.sources.length > 0 && (
                <div className="mt-2 pt-1.5">
                  <p className="text-[10px] text-text-secondary font-medium mb-1">Sources:</p>
                  <div className="flex flex-wrap gap-1">
                    {message.meta.sources.slice(0, 5).map((src, i) => (
                      <a
                        key={i}
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[10px] text-teal hover:text-teal-dark px-1.5 py-0.5 rounded bg-teal/5 border border-teal/10 hover:border-teal/20 transition-colors truncate max-w-[200px]"
                      >
                        <ExternalLink size={8} />
                        {(() => { try { return new URL(src).hostname; } catch { return src.slice(0, 30); } })()}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 flex gap-3 items-end"
      >
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask TradeGuide anything... (Hindi or English)"
            className="w-full dash-card rounded-xl px-4 py-3 pr-12 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-saffron/50 resize-none min-h-[48px] max-h-[120px] transition-all"
            rows={1}
            disabled={loading}
          />
        </div>
        <motion.button
          whileHover={!loading && input.trim() ? { scale: 1.05 } : {}}
          whileTap={!loading && input.trim() ? { scale: 0.95 } : {}}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="bg-gradient-to-br from-saffron to-saffron-light text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 shadow-lg shadow-saffron/20"
        >
          <Send size={20} />
        </motion.button>
      </motion.div>

      <p className="text-gray-400 text-[10px] text-center mt-2">
        AI-generated guidance for reference only. Verify with a licensed CHA for official advice.
      </p>
    </div>
  );
}
