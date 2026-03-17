'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, AlertTriangle, CheckCircle, Clock, Database, RefreshCw, Copy, Download, WifiOff, CreditCard, Shield, Zap, ChevronUp, MessageCircle, ArrowUp, History, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from 'jspdf';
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

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  label?: string; // Short label for history pills e.g. "1000 units"
}

// Suggestion chips per tool
const FOLLOW_UP_CHIPS: Record<string, { label: string; prompt: string }[]> = {
  'landed-cost': [
    { label: '📦 Change Quantity', prompt: 'What if I change the quantity to ' },
    { label: '💰 Change Price', prompt: 'What if I change the price to ' },
    { label: '🌍 Change Country', prompt: 'Same but from ' },
    { label: '🚢 Change Shipping', prompt: 'What if I use air freight instead?' },
  ],
  'duty-calculator': [
    { label: '📦 Different Product', prompt: 'Calculate duty for ' },
    { label: '🌍 Change Origin', prompt: 'Same product but from ' },
    { label: '💰 Change CIF', prompt: 'What if CIF value is ' },
    { label: '📊 Compare Duties', prompt: 'Compare duties between ' },
  ],
  'hs-code': [
    { label: '🔍 Similar Products', prompt: 'What about similar product: ' },
    { label: '📋 Check Duties', prompt: 'What are the duties for this HS code?' },
    { label: '📊 Market Data', prompt: 'Show trade data for this HS code' },
    { label: '🌍 Country-Specific', prompt: 'Is this HS code different for ' },
  ],
  'buyer-finder': [
    { label: '🔍 More Buyers', prompt: 'Show me more buyers for this product' },
    { label: '🌍 Different Country', prompt: 'Find buyers in ' },
    { label: '📦 Different Product', prompt: 'Find buyers for ' },
    { label: '📊 Market Size', prompt: 'What is the market size for this?' },
  ],
  'sanctions-checker': [
    { label: '🔍 Check Another', prompt: 'Also check ' },
    { label: '🌍 Different Country', prompt: 'Check sanctions for entities in ' },
    { label: '📋 Compliance Tips', prompt: 'What compliance steps should I follow?' },
  ],
  'freight-predictor': [
    { label: '🚢 Different Route', prompt: 'What about shipping to ' },
    { label: '📦 Change Volume', prompt: 'What if I ship ' },
    { label: '✈️ Air vs Sea', prompt: 'Compare air freight vs sea freight' },
    { label: '📅 Different Timeline', prompt: 'What if I need delivery by ' },
  ],
  'trade-intelligence': [
    { label: '📊 Different Period', prompt: 'Show data for ' },
    { label: '🌍 Compare Countries', prompt: 'Compare with ' },
    { label: '📈 Trend Analysis', prompt: 'Show trend analysis for this' },
    { label: '🔍 Deeper Analysis', prompt: 'Give me a deeper breakdown of ' },
  ],
  'trade-finance': [
    { label: '💳 Different Amount', prompt: 'What if the LC value is ' },
    { label: '📋 Compare Options', prompt: 'Compare LC vs DA vs DP terms' },
    { label: '🏦 Bank Charges', prompt: 'Break down all bank charges' },
    { label: '⚠️ Risk Analysis', prompt: 'What are the risks involved?' },
  ],
  'packaging-compliance': [
    { label: '🌍 Different Country', prompt: 'What are requirements for ' },
    { label: '📦 Different Material', prompt: 'What if I use ' },
    { label: '📋 Certification', prompt: 'What certifications do I need?' },
    { label: '🏷️ Labeling Rules', prompt: 'What labeling is required?' },
  ],
  'document-checker': [
    { label: '📋 Missing Docs', prompt: 'What documents am I missing?' },
    { label: '✅ Compliance Check', prompt: 'Check compliance for ' },
    { label: '🔍 Specific Document', prompt: 'Tell me more about ' },
  ],
  'trade-intelligence-pro': [
    { label: '📊 Market Trends', prompt: 'Show market trends for ' },
    { label: '🌍 Compare Markets', prompt: 'Compare markets: ' },
    { label: '📈 Growth Analysis', prompt: 'Which markets are growing fastest?' },
    { label: '🔍 Competitor Analysis', prompt: 'Show competitor landscape for ' },
  ],
  'smart-doc-processor': [
    { label: '📋 Extract Data', prompt: 'Extract key data points from this' },
    { label: '✅ Verify Document', prompt: 'Verify this document for compliance' },
    { label: '🔍 Cross-Check', prompt: 'Cross-check with ' },
  ],
  'icegate-dgft': [
    { label: '📋 Check Status', prompt: 'Check status for ' },
    { label: '🔍 IEC Details', prompt: 'Show IEC details for ' },
    { label: '📊 DGFT Schemes', prompt: 'What DGFT schemes apply here?' },
  ],
  'compliance-dashboard': [
    { label: '📋 Risk Areas', prompt: 'What are the top risk areas?' },
    { label: '✅ Action Items', prompt: 'List priority action items' },
    { label: '📊 Compliance Score', prompt: 'Break down the compliance score' },
  ],
  'document-generator': [
    { label: '📄 Different Document', prompt: 'Generate a ' },
    { label: '✏️ Change Details', prompt: 'Update the document with ' },
    { label: '📋 Add Missing Fields', prompt: 'Fill in the missing fields with ' },
    { label: '🔍 Validate Document', prompt: 'Check this document for compliance issues' },
  ],
  'customs-assistant': [
    { label: '🔍 Different Product', prompt: 'Check customs for ' },
    { label: '🌍 Different Country', prompt: 'Same product but from ' },
    { label: '💰 Change Value', prompt: 'What if the value is ' },
    { label: '📋 Document Checklist', prompt: 'Give me the complete document checklist' },
  ],
  'fta-finder': [
    { label: '🌍 Different Country', prompt: 'Check FTA benefits for ' },
    { label: '📦 Different Product', prompt: 'Check FTA for HS code ' },
    { label: '💰 Calculate Savings', prompt: 'Calculate annual savings if I import monthly' },
    { label: '📋 RoO Details', prompt: 'Explain the Rules of Origin in detail' },
  ],
  'supply-chain': [
    { label: '🚢 Alternate Route', prompt: 'Suggest alternate routes for ' },
    { label: '📦 Different Port', prompt: 'What if I use port ' },
    { label: '📊 Cost Comparison', prompt: 'Compare costs for different routes' },
    { label: '⏱️ Transit Time', prompt: 'What is the fastest route?' },
  ],
};

// Default chips for tools not specifically mapped
const DEFAULT_CHIPS = [
  { label: '🔍 More Details', prompt: 'Give me more details about ' },
  { label: '📊 Compare Options', prompt: 'Compare alternatives for ' },
  { label: '💡 Recommendations', prompt: 'What do you recommend for ' },
];

const markdownComponents = {
  h1: ({ children }: { children?: React.ReactNode }) => <h1 className="text-lg font-extrabold text-white-off mt-5 mb-2 pb-1 border-b border-white/10">{children}</h1>,
  h2: ({ children }: { children?: React.ReactNode }) => <h2 className="text-base font-bold text-white-off mt-5 mb-2 pb-1 border-b border-white/10">{children}</h2>,
  h3: ({ children }: { children?: React.ReactNode }) => <h3 className="text-sm font-semibold text-saffron mt-4 mb-1.5">{children}</h3>,
  p: ({ children }: { children?: React.ReactNode }) => <p className="mb-2 leading-relaxed text-gray-text">{children}</p>,
  strong: ({ children }: { children?: React.ReactNode }) => <strong className="text-white-off font-semibold">{children}</strong>,
  em: ({ children }: { children?: React.ReactNode }) => <em className="text-gray-text italic">{children}</em>,
  ul: ({ children }: { children?: React.ReactNode }) => <ul className="list-disc ml-5 mb-3 space-y-1.5">{children}</ul>,
  ol: ({ children }: { children?: React.ReactNode }) => <ol className="list-decimal ml-5 mb-3 space-y-1.5">{children}</ol>,
  li: ({ children }: { children?: React.ReactNode }) => <li className="text-sm text-gray-text leading-relaxed pl-1">{children}</li>,
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => <a href={href} className="text-blue-light underline hover:text-blue-300" target="_blank" rel="noopener noreferrer">{children}</a>,
  code: ({ children }: { children?: React.ReactNode }) => <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs text-saffron font-mono">{children}</code>,
  blockquote: ({ children }: { children?: React.ReactNode }) => <blockquote className="border-l-2 border-saffron/40 pl-4 py-1 my-3 bg-saffron/5 rounded-r-lg">{children}</blockquote>,
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="overflow-x-auto my-4 rounded-xl border border-white/10 bg-white/[0.02]">
      <table className="w-full text-xs border-collapse min-w-[400px]">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => <thead className="bg-white/8 border-b border-white/10">{children}</thead>,
  tbody: ({ children }: { children?: React.ReactNode }) => <tbody className="divide-y divide-white/5">{children}</tbody>,
  tr: ({ children }: { children?: React.ReactNode }) => <tr className="hover:bg-white/[0.03] transition-colors">{children}</tr>,
  th: ({ children }: { children?: React.ReactNode }) => <th className="text-left px-3 py-2.5 text-white-off font-semibold text-xs uppercase tracking-wider whitespace-nowrap">{children}</th>,
  td: ({ children }: { children?: React.ReactNode }) => <td className="px-3 py-2.5 text-gray-text text-xs leading-relaxed">{children}</td>,
  hr: () => <hr className="border-white/10 my-4" />,
};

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
  const [inputCollapsed, setInputCollapsed] = useState(false);

  // Follow-up chat state
  const [followUpText, setFollowUpText] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const followUpInputRef = useRef<HTMLInputElement>(null);
  const resultsEndRef = useRef<HTMLDivElement>(null);

  const chips = FOLLOW_UP_CHIPS[toolId] || DEFAULT_CHIPS;

  // Scroll to bottom of results when new result arrives
  useEffect(() => {
    if (result && resultsEndRef.current) {
      resultsEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [result]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const buildQueryString = () => {
    return Object.entries(formData)
      .filter(([, v]) => v)
      .map(([k, v]) => {
        const field = fields.find(f => f.name === k);
        if (field?.isCurrencyField) {
          return `${field.label}: ${currencyInfo.symbol}${v} ${currency}`;
        }
        return `${field?.label || k}: ${v}`;
      })
      .join('\n');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorInfo(null);
    setResult(null);
    // Reset conversation on new primary submit
    setConversation([]);
    setShowHistory(false);

    try {
      const queryStr = buildQueryString();

      const res = await fetch(`/api/tools/${toolId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryStr }),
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
      setInputCollapsed(true);
      // Store the initial conversation turn
      setConversation([
        { role: 'user', content: queryStr, label: 'Initial query' },
        { role: 'assistant', content: data.result },
      ]);
    } catch {
      setErrorInfo({ message: 'Network error. Check your connection.', code: 'NETWORK', canRetry: true });
    }

    setLoading(false);
  };

  const handleFollowUp = async (message?: string) => {
    const query = message || followUpText.trim();
    if (!query || followUpLoading) return;

    setFollowUpText('');
    setFollowUpLoading(true);

    // Extract a short label for history
    const shortLabel = query.length > 40 ? query.substring(0, 37) + '...' : query;

    try {
      // Build the follow-up query with context
      const followUpQuery = `FOLLOW-UP REQUEST from customer:\n"${query}"\n\nINSTRUCTIONS: Extract any changed values from the follow-up request and recalculate the full result with those new values. Keep all other values the same as the original. At the top of your response, clearly state: "✏️ RECALCULATED WITH: [what changed]" Then show the full result in the same format as before. If the request is unclear, ask a clarifying question.`;

      // Strip 'label' field — Anthropic API only accepts { role, content }
      const cleanMessages = conversation.map(({ role, content }) => ({ role, content }));

      const res = await fetch(`/api/tools/${toolId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: followUpQuery,
          messages: cleanMessages,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Follow-up failed. Try again.');
        setFollowUpLoading(false);
        return;
      }

      // Update conversation history
      const newConversation: ConversationTurn[] = [
        ...conversation,
        { role: 'user', content: followUpQuery, label: shortLabel },
        { role: 'assistant', content: data.result },
      ];

      // Cap at 10 turns (20 messages) — show "Start New Analysis" beyond that
      setConversation(newConversation);

      // Smoothly update the result
      setResult(prev => prev ? {
        ...prev,
        result: data.result,
        timestamp: data.timestamp,
        usage: data.usage,
        demoMode: data.demoMode,
      } : data);

    } catch {
      toast.error('Network error. Check your connection.');
    }

    setFollowUpLoading(false);
  };

  const handleChipClick = (prompt: string) => {
    setFollowUpText(prompt);
    followUpInputRef.current?.focus();
  };

  const handleExample = (example: string) => {
    const firstTextField = fields.find(f => f.type === 'text' || f.type === 'textarea');
    if (firstTextField) {
      setFormData({ ...formData, [firstTextField.name]: example });
    }
  };

  const handleNewAnalysis = () => {
    setResult(null);
    setConversation([]);
    setInputCollapsed(false);
    setShowHistory(false);
    setFollowUpText('');
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result.result);
      toast.success('Copied to clipboard');
    }
  };

  const downloadPDF = () => {
    if (!result) return;

    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const usableWidth = pageWidth - margin * 2;
      let y = margin;

      const addNewPageIfNeeded = (requiredSpace: number) => {
        if (y + requiredSpace > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
      };

      // ── Header with branding ──
      doc.setFillColor(26, 31, 46); // dark bg
      doc.rect(0, 0, pageWidth, 38, 'F');
      doc.setTextColor(255, 107, 53); // brand orange
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('TradeAI India', margin, 18);
      doc.setTextColor(180, 180, 190);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(title, margin, 27);
      doc.setFontSize(8);
      doc.text(`Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`, margin, 33);
      y = 45;

      // ── Query section ──
      doc.setFillColor(240, 242, 245);
      doc.roundedRect(margin, y, usableWidth, 8, 2, 2, 'F');
      doc.setTextColor(60, 60, 80);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('YOUR QUERY', margin + 4, y + 5.5);
      y += 12;

      doc.setTextColor(50, 50, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const queryStr = buildQueryString();
      const queryLines = doc.splitTextToSize(queryStr, usableWidth - 4);
      addNewPageIfNeeded(queryLines.length * 4.5 + 5);
      doc.text(queryLines, margin + 2, y);
      y += queryLines.length * 4.5 + 8;

      // ── Results section ──
      addNewPageIfNeeded(15);
      doc.setFillColor(240, 242, 245);
      doc.roundedRect(margin, y, usableWidth, 8, 2, 2, 'F');
      doc.setTextColor(60, 60, 80);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('AI ANALYSIS RESULTS', margin + 4, y + 5.5);
      y += 12;

      // Parse markdown into clean text for PDF
      const rawText = result.result;
      const lines = rawText.split('\n');

      doc.setTextColor(40, 40, 50);

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          y += 3; // blank line spacing
          continue;
        }

        // Handle headers
        if (trimmed.startsWith('### ')) {
          addNewPageIfNeeded(10);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 107, 53);
          const headerLines = doc.splitTextToSize(trimmed.replace(/^###\s+/, ''), usableWidth - 4);
          doc.text(headerLines, margin + 2, y);
          y += headerLines.length * 5 + 2;
          doc.setTextColor(40, 40, 50);
          continue;
        }
        if (trimmed.startsWith('## ')) {
          addNewPageIfNeeded(12);
          doc.setFontSize(11);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 107, 53);
          const headerLines = doc.splitTextToSize(trimmed.replace(/^##\s+/, ''), usableWidth - 4);
          doc.text(headerLines, margin + 2, y);
          y += headerLines.length * 5.5 + 3;
          doc.setTextColor(40, 40, 50);
          continue;
        }
        if (trimmed.startsWith('# ')) {
          addNewPageIfNeeded(14);
          doc.setFontSize(13);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 107, 53);
          const headerLines = doc.splitTextToSize(trimmed.replace(/^#\s+/, ''), usableWidth - 4);
          doc.text(headerLines, margin + 2, y);
          y += headerLines.length * 6 + 4;
          doc.setTextColor(40, 40, 50);
          continue;
        }

        // Handle table rows
        if (trimmed.startsWith('|')) {
          // Skip separator rows like |---|---|
          if (trimmed.match(/^\|[\s-:|]+\|$/)) continue;

          const cells = trimmed.split('|').filter(c => c.trim()).map(c => c.trim());
          if (cells.length === 0) continue;

          addNewPageIfNeeded(7);
          const colWidth = (usableWidth - 4) / cells.length;
          const isHeader = lines[lines.indexOf(line) + 1]?.trim().match(/^\|[\s-:|]+\|$/);

          doc.setFontSize(8);
          doc.setFont('helvetica', isHeader ? 'bold' : 'normal');

          if (isHeader) {
            doc.setFillColor(230, 232, 238);
            doc.rect(margin + 1, y - 3.5, usableWidth - 2, 6, 'F');
          }

          cells.forEach((cell, i) => {
            const cellText = doc.splitTextToSize(cell, colWidth - 3);
            doc.text(cellText[0] || '', margin + 2 + i * colWidth, y);
          });
          y += 5.5;
          continue;
        }

        // Handle bullet points
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.match(/^\d+\.\s/)) {
          doc.setFontSize(9);
          doc.setFont('helvetica', 'normal');
          const bulletText = trimmed.replace(/^[-*]\s+/, '• ').replace(/^\d+\.\s+/, (m) => m);
          const bulletLines = doc.splitTextToSize(bulletText, usableWidth - 10);
          addNewPageIfNeeded(bulletLines.length * 4.5 + 2);
          doc.text(bulletLines, margin + 6, y);
          y += bulletLines.length * 4.5 + 1.5;
          continue;
        }

        // Handle bold text markers like **text**
        const cleanText = trimmed.replace(/\*\*(.*?)\*\*/g, '$1').replace(/__(.*?)__/g, '$1');

        // Regular text
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const wrapped = doc.splitTextToSize(cleanText, usableWidth - 4);
        addNewPageIfNeeded(wrapped.length * 4.5 + 2);
        doc.text(wrapped, margin + 2, y);
        y += wrapped.length * 4.5 + 1.5;
      }

      // ── Footer on every page ──
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setDrawColor(200, 200, 210);
        doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(140, 140, 155);
        doc.text('TradeAI India — AI-generated analysis for reference only. Verify with a licensed CHA.', margin, pageHeight - 10);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 10);
      }

      // Generate filename
      const toolSlug = toolId.replace(/[^a-z0-9]/g, '-');
      const dateStr = new Date().toISOString().split('T')[0];
      doc.save(`TradeAI-${toolSlug}-${dateStr}.pdf`);
      toast.success('PDF downloaded!');
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.error('Failed to generate PDF. Try copying instead.');
    }
  };

  // Count follow-up turns (user messages after the initial one)
  const followUpCount = Math.max(0, Math.floor(conversation.length / 2) - 1);
  const maxFollowUps = 10;
  const followUpHistory = conversation
    .filter(t => t.role === 'user' && t.label !== 'Initial query')
    .map(t => t.label || '');

  return (
    <ToolAccessGate toolId={toolId} toolName={TOOL_NAMES[toolId] || title}>
    <div className="max-w-6xl mx-auto">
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

      <div className="space-y-6">
        {/* Input Panel — compact, full width */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg text-white-off">Input</h2>
            {result && (
              <button
                onClick={() => setInputCollapsed(!inputCollapsed)}
                className="text-xs text-gray-text hover:text-white-off flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                {inputCollapsed ? 'Expand' : 'Collapse'}
                <ChevronUp size={14} className={`transition-transform duration-200 ${inputCollapsed ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {!inputCollapsed && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {fields.map((field, i) => (
                      <motion.div
                        key={field.name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.05 }}
                        className={field.type === 'textarea' ? 'md:col-span-2' : ''}
                      >
                        <label className="text-white-off text-sm font-medium block mb-1.5">{field.label}</label>
                        {field.type === 'textarea' ? (
                          <textarea
                            name={field.name}
                            value={formData[field.name] || ''}
                            onChange={handleChange}
                            className="w-full bg-navy/80 border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50 input-glow min-h-[80px] resize-y transition-all"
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
                  </div>

                  <div className="flex items-center gap-4">
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={!loading ? { scale: 1.01, y: -1 } : {}}
                      whileTap={!loading ? { scale: 0.98 } : {}}
                      className="bg-gradient-to-r from-saffron to-saffron-light text-white py-3 px-8 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-saffron/20 btn-glow"
                    >
                      {loading ? (
                        <>
                          <RefreshCw size={18} className="animate-spin" /> Analysing...
                        </>
                      ) : (
                        <>
                          <Send size={18} /> Analyse with AI
                        </>
                      )}
                    </motion.button>

                    {/* Inline examples */}
                    {examples && examples.length > 0 && (
                      <div className="flex flex-wrap gap-2 flex-1">
                        <span className="text-gray-text/50 text-xs self-center">Try:</span>
                        {examples.map((ex) => (
                          <motion.button
                            key={ex}
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleExample(ex)}
                            className="text-xs bg-white/5 text-gray-text hover:text-white-off hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/8 transition-colors"
                          >
                            {ex}
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results Panel — full width below */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-6 relative"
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
                  <button onClick={downloadPDF} className="text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors" title="Download PDF">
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

            {loading && !followUpLoading && (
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

                {/* Follow-up loading indicator — shown ABOVE results */}
                <AnimatePresence>
                  {followUpLoading && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-3 bg-saffron/5 border border-saffron/15 rounded-xl px-4 py-3"
                    >
                      <div className="relative">
                        <div className="w-5 h-5 border-2 border-saffron/20 rounded-full" />
                        <div className="absolute inset-0 w-5 h-5 border-2 border-transparent border-t-saffron rounded-full animate-spin" />
                      </div>
                      <span className="text-saffron text-sm font-medium">Recalculating...</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Result content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className={`bg-navy/50 rounded-xl p-4 border border-white/5 transition-opacity duration-300 ${followUpLoading ? 'opacity-60' : 'opacity-100'}`}
                >
                  <div className="prose-chat text-white-off text-sm leading-relaxed space-y-3">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={markdownComponents}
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

                {/* ═══════════════════════════════════════════════ */}
                {/* FOLLOW-UP CHAT BAR                             */}
                {/* ═══════════════════════════════════════════════ */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6 pt-5 border-t border-white/10"
                >
                  {/* Conversation History Pills */}
                  {followUpHistory.length > 0 && (
                    <div className="mb-3">
                      <button
                        onClick={() => setShowHistory(!showHistory)}
                        className="flex items-center gap-1.5 text-xs text-gray-text hover:text-white-off transition-colors mb-2"
                      >
                        <History size={12} />
                        <span>{followUpHistory.length} follow-up{followUpHistory.length > 1 ? 's' : ''}</span>
                        <ChevronUp size={12} className={`transition-transform duration-200 ${showHistory ? '' : 'rotate-180'}`} />
                      </button>
                      <AnimatePresence>
                        {showHistory && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="flex flex-wrap gap-1.5 overflow-hidden mb-2"
                          >
                            {followUpHistory.map((label, i) => (
                              <span key={i} className="text-[10px] bg-white/5 text-gray-text px-2 py-1 rounded-full border border-white/8">
                                You asked: {label}
                              </span>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Max follow-ups reached */}
                  {followUpCount >= maxFollowUps ? (
                    <div className="text-center py-3">
                      <p className="text-gray-text text-xs mb-3">You&apos;ve reached the follow-up limit for this session.</p>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleNewAnalysis}
                        className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl bg-gradient-to-r from-saffron to-saffron-light text-white shadow-lg shadow-saffron/20"
                      >
                        <RefreshCw size={14} /> Start New Analysis
                      </motion.button>
                    </div>
                  ) : (
                    <>
                      {/* Suggestion Chips */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {chips.map((chip, i) => (
                          <motion.button
                            key={i}
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleChipClick(chip.prompt)}
                            className="text-xs bg-white/[0.03] text-gray-text hover:text-white-off hover:bg-white/[0.08] px-3 py-1.5 rounded-full border border-white/10 hover:border-saffron/30 transition-all"
                          >
                            {chip.label}
                          </motion.button>
                        ))}
                      </div>

                      {/* Chat Input Bar */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 relative">
                          <MessageCircle size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-text/40" />
                          <input
                            ref={followUpInputRef}
                            type="text"
                            value={followUpText}
                            onChange={(e) => setFollowUpText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleFollowUp();
                              }
                            }}
                            placeholder="Want to change something? Ask here..."
                            disabled={followUpLoading}
                            className="w-full bg-navy/80 border border-white/10 focus:border-saffron/50 rounded-xl pl-10 pr-4 py-3 text-sm text-white-off placeholder:text-gray-text/40 focus:outline-none transition-all disabled:opacity-50"
                          />
                          {followUpText && (
                            <button
                              onClick={() => setFollowUpText('')}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-text/40 hover:text-gray-text transition-colors"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                        <motion.button
                          whileHover={!followUpLoading ? { scale: 1.05 } : {}}
                          whileTap={!followUpLoading ? { scale: 0.95 } : {}}
                          onClick={() => handleFollowUp()}
                          disabled={!followUpText.trim() || followUpLoading}
                          className="bg-gradient-to-r from-saffron to-saffron-light text-white p-3 rounded-xl shadow-lg shadow-saffron/20 disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
                        >
                          {followUpLoading ? (
                            <RefreshCw size={18} className="animate-spin" />
                          ) : (
                            <ArrowUp size={18} />
                          )}
                        </motion.button>
                      </div>

                      {/* Helper text */}
                      <p className="text-gray-text/30 text-[10px] mt-2 text-center">
                        e.g. &quot;What if I import 1000 units?&quot; &middot; &quot;Change price to $300&quot; &middot; &quot;Same but from Germany&quot;
                      </p>
                    </>
                  )}
                </motion.div>

                <div ref={resultsEndRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
    </ToolAccessGate>
  );
}
