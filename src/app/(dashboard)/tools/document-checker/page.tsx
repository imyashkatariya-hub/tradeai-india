'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  FileCheck, Upload, Send, AlertTriangle, CheckCircle, Clock, Database,
  RefreshCw, Copy, Download, X, File, FileText, Image as ImageIcon,
  WifiOff, CreditCard, Shield, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ErrorInfo {
  message: string;
  code?: string;
  canRetry: boolean;
}

const DOC_TYPES = [
  { value: 'invoice', label: 'Commercial Invoice' },
  { value: 'packing_list', label: 'Packing List' },
  { value: 'bill_of_lading', label: 'Bill of Lading' },
  { value: 'certificate_of_origin', label: 'Certificate of Origin' },
  { value: 'letter_of_credit', label: 'Letter of Credit' },
  { value: 'shipping_bill', label: 'Shipping Bill' },
  { value: 'other', label: 'Other Document' },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];

export default function DocumentCheckerPage() {
  const [docType, setDocType] = useState('invoice');
  const [textContent, setTextContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    result: string;
    confidence: string;
    source: string;
    timestamp: string;
    disclaimer: string;
    usage: { used: number; limit: number };
    demoMode?: boolean;
    fileName?: string;
  } | null>(null);
  const [errorInfo, setErrorInfo] = useState<ErrorInfo | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (f: File): string | null => {
    if (f.size > MAX_FILE_SIZE) {
      return `File too large (${(f.size / 1024 / 1024).toFixed(1)}MB). Maximum 10MB.`;
    }
    const ext = '.' + f.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Unsupported file type. Please upload PDF, JPEG, PNG, or WebP.`;
    }
    return null;
  };

  const handleFile = (f: File) => {
    const error = validateFile(f);
    if (error) {
      toast.error(error);
      return;
    }
    setFile(f);
    toast.success(`${f.name} ready for verification`);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    if (type === 'application/pdf') return <FileText size={20} className="text-red-400" />;
    if (type.startsWith('image/')) return <ImageIcon size={20} className="text-blue-light" />;
    return <File size={20} className="text-text-secondary" />;
  };

  const handleSubmit = async () => {
    if (!file && !textContent.trim()) {
      toast.error('Please upload a document or paste text');
      return;
    }

    setLoading(true);
    setErrorInfo(null);
    setResult(null);

    try {
      let res: Response;

      if (file) {
        // File upload path
        const formData = new FormData();
        formData.append('file', file);
        formData.append('docType', DOC_TYPES.find(d => d.value === docType)?.label || docType);

        res = await fetch('/api/tools/document-checker', {
          method: 'POST',
          body: formData,
        });
      } else {
        // Text-only path (existing API)
        const queryParts = [
          `Document Type: ${DOC_TYPES.find(d => d.value === docType)?.label || docType}`,
          `Document Content: ${textContent}`,
        ];

        res = await fetch('/api/tools/document-checker', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: queryParts.join('\n') }),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        const errorCode = data.errorCode || '';
        if (res.status === 429 || errorCode === 'LIMIT_REACHED') {
          setErrorInfo({ message: data.error || 'Query limit reached.', code: 'LIMIT_REACHED', canRetry: false });
        } else if (res.status === 401) {
          setErrorInfo({ message: 'Please sign in to use this tool.', code: 'AUTH', canRetry: false });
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

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result.result);
      toast.success('Copied to clipboard');
    }
  };

  return (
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
          className="w-12 h-12 flex items-center justify-center flex-shrink-0"
        >
          <Image src="/icons/3d/document-folder.png" alt="Document Checker" width={44} height={44} className="object-contain" />
        </motion.div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Document Checker</h1>
          <p className="text-text-secondary text-sm mt-1">
            Upload your trade documents or paste text to get instant AI verification. Finds errors, missing fields, and compliance issues.
          </p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="dash-card rounded-2xl p-6"
        >
          <h2 className="font-heading font-semibold text-lg text-text-primary mb-4">Input</h2>

          <div className="space-y-4">
            {/* Document Type */}
            <div>
              <label className="text-text-primary text-sm font-medium block mb-1.5">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-blue-brand/50 input-glow transition-all"
              >
                {DOC_TYPES.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* File Upload Zone */}
            <div>
              <label className="text-text-primary text-sm font-medium block mb-1.5">
                Upload Document <span className="text-text-secondary font-normal">(optional)</span>
              </label>

              {file ? (
                // File preview
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gray-50 border border-green-light/20 rounded-xl p-4 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium truncate">{file.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-text-secondary text-xs">{formatFileSize(file.size)}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-brand/10 text-green-light font-medium">
                        {file.type.split('/')[1]?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    className="p-1.5 rounded-lg text-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              ) : (
                // Drop zone
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-saffron bg-saffron/5'
                      : 'border-border-light hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <motion.div
                    animate={dragActive ? { scale: 1.05, y: -2 } : { scale: 1, y: 0 }}
                    className="flex flex-col items-center"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                      dragActive ? 'bg-saffron/10' : 'bg-gray-50'
                    }`}>
                      <Upload size={22} className={dragActive ? 'text-saffron' : 'text-text-secondary'} />
                    </div>
                    <p className="text-text-primary text-sm font-medium">
                      {dragActive ? 'Drop your document here' : 'Drag & drop or click to upload'}
                    </p>
                    <p className="text-text-secondary/50 text-xs mt-1">
                      PDF, JPEG, PNG, WebP — Max 10MB
                    </p>
                  </motion.div>
                </div>
              )}
            </div>

            {/* OR divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-text-secondary/50 text-xs font-medium">OR paste text</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Text Content */}
            <div>
              <label className="text-text-primary text-sm font-medium block mb-1.5">
                Document Content <span className="text-text-secondary font-normal">(paste text)</span>
              </label>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-blue-brand/50 input-glow min-h-[100px] resize-y transition-all text-sm"
                placeholder="Paste your invoice, packing list, or B/L content here..."
                disabled={!!file}
              />
              {file && (
                <p className="text-text-secondary/50 text-[10px] mt-1">Text input disabled — using uploaded file</p>
              )}
            </div>

            {/* Submit button */}
            <motion.button
              onClick={handleSubmit}
              disabled={loading || (!file && !textContent.trim())}
              whileHover={!loading ? { scale: 1.01, y: -1 } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              className="w-full bg-gradient-to-r from-saffron to-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-saffron/20 btn-glow"
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  {file ? 'Verifying document...' : 'Analysing with AI...'}
                </>
              ) : (
                <>
                  <FileCheck size={18} /> Verify Document
                </>
              )}
            </motion.button>
          </div>

          {/* Examples */}
          <div className="mt-6 pt-4 border-t border-border-light">
            <p className="text-text-secondary text-xs font-medium mb-2">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              {['Check my commercial invoice for cotton textiles', 'Verify packing list consistency'].map((ex) => (
                <motion.button
                  key={ex}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => { setFile(null); setTextContent(ex); }}
                  className="text-xs bg-gray-50 text-text-secondary hover:text-teal hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-border-light transition-colors"
                >
                  {ex}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="dash-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg text-text-primary">Verification Results</h2>
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex gap-1.5"
                >
                  <button onClick={copyResult} className="text-text-secondary hover:text-teal p-1.5 rounded-lg hover:bg-gray-50 transition-colors" title="Copy">
                    <Copy size={16} />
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
                  errorInfo.code === 'NETWORK' ? 'bg-blue-500/10 border-blue-500/20'
                  : errorInfo.code === 'LIMIT_REACHED' ? 'bg-purple-500/10 border-purple-500/20'
                  : 'bg-red-500/10 border-red-500/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {errorInfo.code === 'NETWORK' ? (
                    <WifiOff size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
                  ) : errorInfo.code === 'LIMIT_REACHED' ? (
                    <CreditCard size={18} className="text-purple-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm text-red-400">{errorInfo.message}</p>
                    {errorInfo.canRetry && (
                      <button
                        onClick={handleSubmit}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-text-primary border border-border-light transition-colors"
                      >
                        <RefreshCw size={12} /> Try Again
                      </button>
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
                  className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4"
                >
                  <FileCheck size={28} className="text-text-secondary/40" />
                </motion.div>
                <p className="text-text-secondary text-sm">Upload a document or paste text</p>
                <p className="text-text-secondary/50 text-xs mt-1">AI will verify it for errors & compliance</p>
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
                <p className="text-text-primary text-sm font-medium">
                  {file ? 'AI is scanning your document...' : 'AI is analyzing your text...'}
                </p>
                <p className="text-text-secondary/50 text-xs mt-1">
                  {file ? 'Reading and verifying all fields' : 'This usually takes 10-30 seconds'}
                </p>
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
                      <p className="text-amber-700 text-xs font-semibold">DEMO MODE</p>
                      <p className="text-amber-700/70 text-xs">Showing sample verification. AI service is unavailable.</p>
                    </div>
                  </motion.div>
                )}

                {/* File info badge */}
                {result.fileName && (
                  <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <FileText size={12} /> Analyzed: <span className="text-text-primary font-medium">{result.fileName}</span>
                  </div>
                )}

                {/* Meta info */}
                <div className="flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-green-brand/10 text-green-light border border-green-light/20">
                    <CheckCircle size={12} /> Confidence: {result.confidence}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-blue-brand/10 text-blue-light border border-blue-light/20">
                    <Database size={12} /> {result.source}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-gray-50 text-text-secondary border border-border-light">
                    <Clock size={12} /> {new Date(result.timestamp).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Usage bar */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-gray-50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(result.usage.used / result.usage.limit) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-saffron to-saffron-light rounded-full"
                    />
                  </div>
                  <span className="text-xs text-text-secondary whitespace-nowrap">{result.usage.used} / {result.usage.limit}</span>
                </div>

                {/* Result content */}
                <div className="bg-gray-50 rounded-xl p-4 border border-border-light">
                  <div className="prose-chat text-text-primary text-sm leading-relaxed space-y-3">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({ children }) => <h1 className="text-lg font-extrabold text-text-primary mt-5 mb-2 pb-1 border-b border-border-light">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-base font-bold text-text-primary mt-5 mb-2 pb-1 border-b border-border-light">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-sm font-semibold text-saffron mt-4 mb-1.5">{children}</h3>,
                        p: ({ children }) => <p className="mb-2 leading-relaxed text-text-secondary">{children}</p>,
                        strong: ({ children }) => <strong className="text-text-primary font-semibold">{children}</strong>,
                        ul: ({ children }) => <ul className="list-disc ml-5 mb-3 space-y-1.5">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal ml-5 mb-3 space-y-1.5">{children}</ol>,
                        li: ({ children }) => <li className="text-sm text-text-secondary leading-relaxed pl-1">{children}</li>,
                        a: ({ href, children }) => <a href={href} className="text-blue-light underline hover:text-blue-300" target="_blank" rel="noopener noreferrer">{children}</a>,
                        code: ({ children }) => <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs text-saffron font-mono">{children}</code>,
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-4 rounded-xl border border-border-light bg-gray-50/50">
                            <table className="w-full text-xs border-collapse min-w-[400px]">{children}</table>
                          </div>
                        ),
                        thead: ({ children }) => <thead className="bg-gray-200 border-b border-border-light">{children}</thead>,
                        tbody: ({ children }) => <tbody className="divide-y divide-gray-100">{children}</tbody>,
                        tr: ({ children }) => <tr className="hover:bg-gray-50 transition-colors">{children}</tr>,
                        th: ({ children }) => <th className="text-left px-3 py-2.5 text-text-primary font-semibold text-xs uppercase tracking-wider whitespace-nowrap">{children}</th>,
                        td: ({ children }) => <td className="px-3 py-2.5 text-text-secondary text-xs leading-relaxed">{children}</td>,
                        hr: () => <hr className="border-border-light my-4" />,
                      }}
                    >
                      {result.result}
                    </ReactMarkdown>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="flex items-start gap-2 bg-gold/5 border border-gold/15 rounded-xl p-3">
                  <AlertTriangle size={14} className="text-gold flex-shrink-0 mt-0.5" />
                  <p className="text-gold/80 text-xs">{result.disclaimer}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
