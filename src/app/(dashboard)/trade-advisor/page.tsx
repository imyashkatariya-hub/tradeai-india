'use client';

import { useState, useRef } from 'react';
import { Sparkles, CheckCircle, Loader2, AlertCircle, Play } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';

type Intent = 'export' | 'import';
type StepStatus = 'pending' | 'running' | 'done' | 'error';

interface UIStep {
  key: string;
  label: string;
  status: StepStatus;
  output?: string;
  error?: string;
}

const DEFAULT_STEPS: UIStep[] = [
  { key: 'classify', label: 'Classify the product (HS code)', status: 'pending' },
  { key: 'cost', label: 'Calculate cost + duties/incentives', status: 'pending' },
  { key: 'compliance', label: 'Packaging & labeling compliance', status: 'pending' },
  { key: 'buyers', label: 'Find partners', status: 'pending' },
  { key: 'sanctions', label: 'Sanctions & risk check', status: 'pending' },
  { key: 'finance', label: 'Trade finance recommendation', status: 'pending' },
];

export default function TradeAdvisorPage() {
  const [intent, setIntent] = useState<Intent>('export');
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [destination, setDestination] = useState('');
  const [origin, setOrigin] = useState('');
  const [steps, setSteps] = useState<UIStep[]>(DEFAULT_STEPS);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  function updateStep(key: string, patch: Partial<UIStep>) {
    setSteps((prev) => prev.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  }

  async function startWorkflow() {
    if (!product.trim()) {
      toast.error('Enter a product first');
      return;
    }
    setRunning(true);
    setFinished(false);
    setSteps(DEFAULT_STEPS.map((s) => ({ ...s, status: 'pending', output: undefined, error: undefined })));

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await fetch('/api/agent/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent,
          product,
          quantity: quantity || undefined,
          destination: intent === 'export' ? destination || undefined : undefined,
          origin: intent === 'import' ? origin || undefined : undefined,
        }),
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) {
        const text = await res.text();
        try {
          const j = JSON.parse(text);
          toast.error(j.error || 'Failed to start workflow');
        } catch {
          toast.error(text || 'Failed to start workflow');
        }
        setRunning(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          const eventLine = chunk.split('\n').find((l) => l.startsWith('event: '));
          const dataLine = chunk.split('\n').find((l) => l.startsWith('data: '));
          if (!eventLine || !dataLine) continue;
          const event = eventLine.slice(7).trim();
          const data = JSON.parse(dataLine.slice(6));

          if (event === 'step_started') {
            updateStep(data.key, { status: 'running' });
          } else if (event === 'step_completed') {
            updateStep(data.key, { status: 'done', output: data.output });
          } else if (event === 'step_failed') {
            updateStep(data.key, { status: 'error', error: data.error });
          } else if (event === 'workflow_completed') {
            setFinished(true);
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error(err);
        toast.error('Workflow failed');
      }
    } finally {
      setRunning(false);
    }
  }

  function renderStatus(s: UIStep) {
    if (s.status === 'done') return <CheckCircle className="text-green-500" size={18} />;
    if (s.status === 'running') return <Loader2 className="text-blue-500 animate-spin" size={18} />;
    if (s.status === 'error') return <AlertCircle className="text-red-500" size={18} />;
    return <div className="w-[18px] h-[18px] rounded-full border-2 border-gray-300" />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 text-xs font-bold rounded-full mb-3">
          <Sparkles size={12} /> NEW · AI-POWERED
        </div>
        <h1 className="text-3xl font-bold text-[#1E293B]">AI Trade Advisor</h1>
        <p className="text-gray-600 mt-2 max-w-2xl">
          Tell the AI your trade goal and it will auto-run classification, cost analysis, compliance, partner search, risk checks, and finance recommendations — end to end.
        </p>
      </div>

      {/* Input form */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setIntent('export')}
            disabled={running}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold border ${intent === 'export' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-gray-700 border-gray-200'}`}
          >
            I want to export
          </button>
          <button
            onClick={() => setIntent('import')}
            disabled={running}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold border ${intent === 'import' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-gray-700 border-gray-200'}`}
          >
            I want to import
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-600">Product</label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              disabled={running}
              placeholder="e.g. Basmati rice, cotton t-shirts, industrial pumps"
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600">Quantity (optional)</label>
            <input
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={running}
              placeholder="e.g. 10,000 kg"
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-gray-600">
              {intent === 'export' ? 'Destination country' : 'Origin country'}
            </label>
            <input
              value={intent === 'export' ? destination : origin}
              onChange={(e) => (intent === 'export' ? setDestination(e.target.value) : setOrigin(e.target.value))}
              disabled={running}
              placeholder={intent === 'export' ? 'e.g. United Kingdom' : 'e.g. China'}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>
        </div>

        <button
          onClick={startWorkflow}
          disabled={running || !product.trim()}
          className="mt-4 w-full md:w-auto inline-flex items-center justify-center gap-2 bg-[#F5BA31] hover:bg-[#e5ac2a] disabled:opacity-60 text-black font-bold px-6 py-2.5 rounded-lg"
        >
          {running ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
          {running ? 'Running workflow…' : finished ? 'Run again' : 'Start AI workflow'}
        </button>
      </div>

      {/* Steps / Results */}
      <div className="space-y-3">
        {steps.map((s, idx) => (
          <div
            key={s.key}
            className={`border rounded-xl transition-colors ${
              s.status === 'running'
                ? 'border-blue-300 bg-blue-50/30'
                : s.status === 'done'
                ? 'border-gray-200 bg-white'
                : s.status === 'error'
                ? 'border-red-200 bg-red-50/30'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-3 p-4">
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                {idx + 1}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-[#1E293B] text-sm">{s.label}</p>
                {s.status === 'running' && <p className="text-xs text-blue-600">Running…</p>}
                {s.status === 'error' && <p className="text-xs text-red-600">{s.error}</p>}
              </div>
              {renderStatus(s)}
            </div>

            {s.output && (
              <div className="px-4 pb-4 pt-1 prose prose-sm max-w-none prose-headings:mt-3 prose-headings:mb-2 prose-p:my-1.5">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{s.output}</ReactMarkdown>
              </div>
            )}
          </div>
        ))}
      </div>

      {finished && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          Workflow complete. Review each step above — you can also re-run with different inputs.
        </div>
      )}
    </div>
  );
}
