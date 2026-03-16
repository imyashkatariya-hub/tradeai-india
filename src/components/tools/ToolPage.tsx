'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, AlertTriangle, CheckCircle, Clock, Database, RefreshCw, Copy, Download, WifiOff, CreditCard, Shield, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCurrency } from '@/components/CurrencyProvider';
import ToolAccessGate from '@/components/ToolAccessGate';
import { TOOL_NAMES } from '@/lib/access-control';

interface ToolField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'number';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  isCurrencyField?: boolean;
}

interface ToolPageProps {
  toolId: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  fields: ToolField[];
  examples?: string[];
  resultFooter?: (result: { result: string; formData: Record<string, string> }) => React.ReactNode;
}

interface ErrorInfo {
  message: string;
  code?: string;
  canRetry: boolean;
}

export default function ToolPage({ toolId, title, description, icon, fields, examples, resultFooter }: ToolPageProps) {
  const { currencyInfo, currency, rates } = useCurrency();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    result: string;
    confidence: string;
    source: string;
    timestamp: string;
    disclaimer: string;
    usage: { used: number; limit: number };
    demoMode?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState<ErrorInfo | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorInfo(null);
    setResult(null);

    try {
      const queryParts = Object.entries(formData)
        .filter(([, v]) => v)
        .map(([k, v]) => {
          const field = fields.find(f => f.name === k);
          if (field?.isCurrencyField) {
            return `${field.label}: ${currencyInfo.symbol}${v} ${currency}`;
          }
          return `${field?.label || k}: ${v}`;
        });

      const res = await fetch(`/api/tools/${toolId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryParts.join('\n') }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorCode = data.errorCode || '';
        if (res.status === 403 || errorCode === 'TIER_RESTRICTED') {
          setErrorInfo({ message: data.error || 'This tool requires a higher plan.', code: 'TIER_RESTRICTED', canRetry: false });
        } else if (res.status === 429 || errorCode === 'LIMIT_REACHED') {
          setErrorInfo({ message: data.error || 'Query limit reached.', code: 'LIMIT_REACHED', canRetry: false });
        } else if (res.status === 401) {
          setErrorInfo({ message: 'Please sign in to use this tool.', code: 'AUTH', canRetry: false });
        } else if (errorCode === 'CREDITS_LOW' || res.status === 503) {
          setErrorInfo({ message: data.error || 'AI service temporarily unavailable.', code: 'SERVICE', canRetry: true });
        } else {
          setErrorInfo({ message: data.error || 'Something went wrong.', code: errorCode, canRetry: true });
        }
        setLoading(false);
        return;
      }

      setResult(data);
    } catch {
      setErrorInfo({ message: 'Network error. Check your connection.', code: 'NETWORK', canRetry: true });
    }

    setLoading(false);
  };

  const handleExample = (example: string) => {
    const firstTextField = fields.find(f => f.type === 'text' || f.type === 'textarea');
    if (firstTextField) {
      setFormData({ ...formData, [firstTextField.name]: example });
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result.result);
      toast.success('Copied to clipboard');
    }
  };

  return (
    <ToolAccessGate toolId={toolId} toolName={TOOL_NAMES[toolId] || title}>
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start gap-4 mb-8"
      >
        <motion.div
          whileHover={{ scale: 1.1, rotate: 3 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-brand to-blue-light flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-brand/20"
        >
          {icon}
        </motion.div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-white-off">{title}</h1>
          <p className="text-gray-text text-sm mt-1">{description}</p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-6"
        >
          <h2 className="font-heading font-semibold text-lg text-white-off mb-4">Input</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((field, i) => (
              <motion.div
                key={field.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
              >
                <label className="text-white-off text-sm font-medium block mb-1.5">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    className="w-full bg-navy/80 border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50 input-glow min-h-[100px] resize-y transition-all"
                    placeholder={field.placeholder}
                    required={field.required}
                  />
                ) : field.type === 'select' ? (
                  <select
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    className="w-full bg-navy/80 border border-white/10 rounded-xl px-4 py-3 text-white-off focus:outline-none focus:border-blue-brand/50 input-glow transition-all"
                    required={field.required}
                  >
                    <option value="">{field.placeholder}</option>
                    {field.options?.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : field.isCurrencyField ? (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-saffron text-sm font-medium">
                      {currencyInfo.symbol}
                    </span>
                    <input
                      name={field.name}
                      type="text"
                      value={formData[field.name] || ''}
                      onChange={handleChange}
                      className="w-full bg-navy/80 border border-white/10 rounded-xl pl-10 pr-16 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50 input-glow transition-all"
                      placeholder={field.placeholder?.replace(/\(.*?\)/, `(${currency})`)}
                      required={field.required}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-text/50 text-xs font-medium">
                      {currency}
                    </span>
                  </div>
                ) : (
                  <input
                    name={field.name}
                    type={field.type}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    className="w-full bg-navy/80 border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50 input-glow transition-all"
                    placeholder={field.placeholder}
                    required={field.required}
                  />
                )}
              </motion.div>
            ))}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={!loading ? { scale: 1.01, y: -1 } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              className="w-full bg-gradient-to-r from-saffron to-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-saffron/20 btn-glow"
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" /> Analysing with AI...
                </>
              ) : (
                <>
                  <Send size={18} /> Analyse with AI
                </>
              )}
            </motion.button>
          </form>

          {/* Examples */}
          {examples && examples.length > 0 && (
            <div className="mt-6 pt-4 border-t border-white/8">
              <p className="text-gray-text text-xs font-medium mb-2">Try these examples:</p>
              <div className="flex flex-wrap gap-2">
                {examples.map((ex) => (
                  <motion.button
                    key={ex}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleExample(ex)}
                    className="text-xs bg-white/5 text-gray-text hover:text-white-off hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/8 transition-colors"
                  >
                    {ex}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg text-white-off">Results</h2>
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex gap-1.5"
                >
                  <button onClick={copyResult} className="text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors" title="Copy">
                    <Copy size={16} />
                  </button>
                  <button className="text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors" title="Download">
                    <Download size={16} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            {errorInfo && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`rounded-xl p-4 mb-4 border ${
                  errorInfo.code === 'SERVICE' || errorInfo.code === 'CREDITS_LOW'
                    ? 'bg-amber-500/10 border-amber-500/20'
                    : errorInfo.code === 'NETWORK'
                    ? 'bg-blue-500/10 border-blue-500/20'
                    : errorInfo.code === 'LIMIT_REACHED'
                    ? 'bg-purple-500/10 border-purple-500/20'
                    : 'bg-red-500/10 border-red-500/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {errorInfo.code === 'NETWORK' ? (
                    <WifiOff size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
                  ) : errorInfo.code === 'LIMIT_REACHED' ? (
                    <CreditCard size={18} className="text-purple-400 flex-shrink-0 mt-0.5" />
                  ) : errorInfo.code === 'SERVICE' || errorInfo.code === 'CREDITS_LOW' ? (
                    <Shield size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`text-sm ${
                      errorInfo.code === 'SERVICE' || errorInfo.code === 'CREDITS_LOW' ? 'text-amber-300'
                      : errorInfo.code === 'NETWORK' ? 'text-blue-300'
                      : errorInfo.code === 'LIMIT_REACHED' ? 'text-purple-300'
                      : 'text-red-400'
                    }`}>{errorInfo.message}</p>
                    {errorInfo.canRetry && (
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSubmit()}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white-off border border-white/10 transition-colors"
                      >
                        <RefreshCw size={12} /> Try Again
                      </motion.button>
                    )}
                    {errorInfo.code === 'LIMIT_REACHED' && (
                      <a href="/settings" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-saffron/10 hover:bg-saffron/20 text-saffron border border-saffron/20 transition-colors">
                        Upgrade Plan →
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {!result && !errorInfo && !loading && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-64 text-center"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4"
                >
                  {icon}
                </motion.div>
                <p className="text-gray-text text-sm">Enter your query and click &quot;Analyse with AI&quot;</p>
                <p className="text-gray-text/50 text-xs mt-1">Results will appear here</p>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-64"
              >
                <div className="relative mb-6">
                  <div className="w-12 h-12 border-2 border-saffron/20 rounded-full" />
                  <div className="absolute inset-0 w-12 h-12 border-2 border-transparent border-t-saffron rounded-full animate-spin" />
                </div>
                <p className="text-white-off text-sm font-medium">AI is analyzing your query...</p>
                <p className="text-gray-text/50 text-xs mt-1">This usually takes 10-30 seconds</p>

                {/* Loading skeleton preview */}
                <div className="w-full mt-6 space-y-2">
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-4/5 rounded" />
                  <div className="skeleton h-3 w-3/5 rounded" />
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
                className="space-y-4"
              >
                {/* Demo Mode Banner */}
                {result.demoMode && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 mb-2"
                  >
                    <Zap size={16} className="text-amber-400 flex-shrink-0" />
                    <div>
                      <p className="text-amber-300 text-xs font-semibold">DEMO MODE</p>
                      <p className="text-amber-300/70 text-xs">Showing sample data — AI service is unavailable. Results are illustrative examples.</p>
                    </div>
                  </motion.div>
                )}

                {/* Meta info */}
                <div className="flex flex-wrap gap-2.5">
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-green-brand/10 text-green-light border border-green-light/20"
                  >
                    <CheckCircle size={12} /> Confidence: {result.confidence}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-blue-brand/10 text-blue-light border border-blue-light/20"
                  >
                    <Database size={12} /> {result.source}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-white/5 text-gray-text border border-white/10"
                  >
                    <Clock size={12} /> {new Date(result.timestamp).toLocaleString('en-IN')}
                  </motion.span>
                  {currency !== 'INR' && rates && rates[currency] && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.25 }}
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-saffron/10 text-saffron border border-saffron/20"
                    >
                      {currencyInfo.flag} 1 {currency} = ₹{rates[currency].toFixed(2)}
                    </motion.span>
                  )}
                </div>

                {/* Usage bar */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(result.usage.used / result.usage.limit) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-saffron to-saffron-light rounded-full"
                    />
                  </div>
                  <span className="text-xs text-gray-text whitespace-nowrap">{result.usage.used} / {result.usage.limit}</span>
                </div>

                {/* Result content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="bg-navy/50 rounded-xl p-4 border border-white/5"
                >
                  <div className="prose-chat text-white-off text-sm leading-relaxed space-y-3">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({ children }) => <h1 className="text-lg font-extrabold text-white-off mt-5 mb-2 pb-1 border-b border-white/10">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-base font-bold text-white-off mt-5 mb-2 pb-1 border-b border-white/10">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-sm font-semibold text-saffron mt-4 mb-1.5">{children}</h3>,
                        p: ({ children }) => <p className="mb-2 leading-relaxed text-gray-text">{children}</p>,
                        strong: ({ children }) => <strong className="text-white-off font-semibold">{children}</strong>,
                        em: ({ children }) => <em className="text-gray-text italic">{children}</em>,
                        ul: ({ children }) => <ul className="list-disc ml-5 mb-3 space-y-1.5">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal ml-5 mb-3 space-y-1.5">{children}</ol>,
                        li: ({ children }) => <li className="text-sm text-gray-text leading-relaxed pl-1">{children}</li>,
                        a: ({ href, children }) => <a href={href} className="text-blue-light underline hover:text-blue-300" target="_blank" rel="noopener noreferrer">{children}</a>,
                        code: ({ children }) => <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs text-saffron font-mono">{children}</code>,
                        blockquote: ({ children }) => <blockquote className="border-l-2 border-saffron/40 pl-4 py-1 my-3 bg-saffron/5 rounded-r-lg">{children}</blockquote>,
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-4 rounded-xl border border-white/10 bg-white/[0.02]">
                            <table className="w-full text-xs border-collapse min-w-[400px]">{children}</table>
                          </div>
                        ),
                        thead: ({ children }) => <thead className="bg-white/8 border-b border-white/10">{children}</thead>,
                        tbody: ({ children }) => <tbody className="divide-y divide-white/5">{children}</tbody>,
                        tr: ({ children }) => <tr className="hover:bg-white/[0.03] transition-colors">{children}</tr>,
                        th: ({ children }) => <th className="text-left px-3 py-2.5 text-white-off font-semibold text-xs uppercase tracking-wider whitespace-nowrap">{children}</th>,
                        td: ({ children }) => <td className="px-3 py-2.5 text-gray-text text-xs leading-relaxed">{children}</td>,
                        hr: () => <hr className="border-white/10 my-4" />,
                      }}
                    >
                      {result.result}
                    </ReactMarkdown>
                  </div>
                </motion.div>

                {/* Disclaimer */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-2 bg-gold/5 border border-gold/15 rounded-xl p-3"
                >
                  <AlertTriangle size={14} className="text-gold flex-shrink-0 mt-0.5" />
                  <p className="text-gold/80 text-xs">{result.disclaimer}</p>
                </motion.div>

                {/* Custom result footer (e.g., Buyer Finder contact actions) */}
                {resultFooter && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    {resultFooter({ result: result.result, formData })}
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
    </ToolAccessGate>
  );
}
