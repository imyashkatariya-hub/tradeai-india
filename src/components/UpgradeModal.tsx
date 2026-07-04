'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { X, CheckCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Plan = 'STARTER' | 'PRO';
type BillingCycle = 'monthly' | 'yearly';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultPlan?: Plan;
}

const PLAN_META: Record<Plan, { name: string; monthly: number; yearly: number; features: string[] }> = {
  STARTER: {
    name: 'Starter',
    monthly: 999,
    yearly: 9999,
    features: [
      'Unlimited queries on 8 free tools',
      'Buyer / Supplier Finder',
      'Trade Finance tools',
      'Document Generator',
      '50 TradeGuide chats/month',
      'Email support',
    ],
  },
  PRO: {
    name: 'Pro',
    monthly: 2999,
    yearly: 29999,
    features: [
      'Everything in Starter',
      'All 19 tools unlocked',
      'Shipment Search (600M+ records)',
      'Unlimited TradeGuide',
      'Compliance Dashboard',
      'Priority support',
    ],
  },
};

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function UpgradeModal({ open, onClose, defaultPlan = 'PRO' }: Props) {
  const { data: session } = useSession();
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(defaultPlan);
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPlan(defaultPlan);
  }, [defaultPlan]);

  if (!open) return null;

  const meta = PLAN_META[plan];
  const amount = cycle === 'monthly' ? meta.monthly : meta.yearly;

  async function handleCheckout() {
    if (!session?.user) {
      router.push('/login?redirect=/pricing');
      return;
    }

    setLoading(true);
    try {
      const scriptOk = await loadRazorpayScript();
      if (!scriptOk) {
        toast.error('Failed to load Razorpay. Check your connection.');
        return;
      }

      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, billingCycle: cycle }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to start checkout');
        return;
      }

      if (!data.keyId) {
        toast.error('Razorpay is not configured on the server.');
        return;
      }

      const rzp = new window.Razorpay!({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'TradeAI India',
        description: `${PLAN_META[plan].name} plan — ${cycle}`,
        order_id: data.orderId,
        prefill: { name: data.name, email: data.email },
        theme: { color: '#2563EB' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const vr = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const vd = await vr.json();
            if (vr.ok && vd.success) {
              toast.success(`Welcome to ${PLAN_META[plan].name}! Reloading...`);
              setTimeout(() => window.location.reload(), 1200);
            } else {
              toast.error(vd.error || 'Payment verification failed');
            }
          } catch {
            toast.error('Verification request failed');
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-bold text-lg text-[#1E293B]">Upgrade your plan</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {/* Plan switcher */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {(['STARTER', 'PRO'] as Plan[]).map((p) => (
              <button
                key={p}
                onClick={() => setPlan(p)}
                className={`py-2 rounded-lg text-sm font-bold border transition-colors ${
                  plan === p ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#1E293B] border-gray-200 hover:border-[#2563EB]'
                }`}
              >
                {PLAN_META[p].name}
              </button>
            ))}
          </div>

          {/* Cycle toggle */}
          <div className="flex items-center justify-center gap-1 bg-gray-100 p-1 rounded-lg mb-5">
            <button
              onClick={() => setCycle('monthly')}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold ${cycle === 'monthly' ? 'bg-white shadow text-[#1E293B]' : 'text-gray-500'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setCycle('yearly')}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold ${cycle === 'yearly' ? 'bg-white shadow text-[#1E293B]' : 'text-gray-500'}`}
            >
              Yearly <span className="text-green-600">(save 16%)</span>
            </button>
          </div>

          {/* Price */}
          <div className="text-center mb-5">
            <div className="text-4xl font-bold text-[#1E293B]">
              ₹{amount.toLocaleString('en-IN')}
              <span className="text-base font-normal text-gray-500 ml-1">/{cycle === 'monthly' ? 'mo' : 'yr'}</span>
            </div>
          </div>

          {/* Features */}
          <ul className="space-y-2 mb-6">
            {meta.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-[#1E293B]">
                <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="w-full bg-[#F5BA31] hover:bg-[#e5ac2a] disabled:opacity-60 text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? 'Opening checkout...' : `Pay with Razorpay`}
          </button>

          <p className="text-xs text-center text-gray-400 mt-3">
            Secured by Razorpay · UPI, cards, net banking · Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
}
