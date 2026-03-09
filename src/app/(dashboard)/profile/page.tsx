'use client';

import { useSession } from 'next-auth/react';
import { UserCircle, Building2, Shield, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;

  const kycSteps = [
    { id: 'email', label: 'Email Verified', status: 'done' },
    { id: 'gstin', label: 'GSTIN Verified', status: user?.kycStatus !== 'NONE' ? 'done' : 'pending' },
    { id: 'iec', label: 'IEC Code Verified', status: user?.kycStatus === 'BUSINESS' || user?.kycStatus === 'PREMIUM' || user?.kycStatus === 'ELITE' ? 'done' : 'pending' },
    { id: 'bank', label: 'Bank Verified', status: user?.kycStatus === 'PREMIUM' || user?.kycStatus === 'ELITE' ? 'done' : 'pending' },
    { id: 'video', label: 'Video KYC', status: user?.kycStatus === 'ELITE' ? 'done' : 'pending' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-brand to-blue-light flex items-center justify-center">
          <UserCircle size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl text-white-off">Profile</h1>
          <p className="text-gray-text text-sm">Manage your account and verification</p>
        </div>
      </div>

      {/* Business Info */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <Building2 size={18} /> Business Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Name', value: user?.name as string },
            { label: 'Email', value: user?.email as string },
            { label: 'Company', value: (user?.company as string) || 'Not set' },
            { label: 'Role', value: (user?.role as string) || 'Exporter' },
          ].map(item => (
            <div key={item.label}>
              <label className="text-gray-text text-xs font-medium block mb-1">{item.label}</label>
              <p className="text-white-off text-sm bg-navy/50 rounded-lg px-3 py-2 border border-white/5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* KYC Status */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <Shield size={18} /> KYC Verification
        </h2>
        <div className="space-y-3">
          {kycSteps.map((step) => (
            <div key={step.id} className="flex items-center gap-3 p-3 rounded-xl bg-navy/30 border border-white/5">
              {step.status === 'done' ? (
                <CheckCircle size={18} className="text-green-light flex-shrink-0" />
              ) : (
                <AlertCircle size={18} className="text-gray-text flex-shrink-0" />
              )}
              <span className={`text-sm ${step.status === 'done' ? 'text-white-off' : 'text-gray-text'}`}>
                {step.label}
              </span>
              {step.status === 'done' ? (
                <span className="ml-auto text-[10px] text-green-light bg-green-brand/10 px-2 py-0.5 rounded-full">Completed</span>
              ) : (
                <button className="ml-auto text-[10px] text-saffron bg-saffron/10 px-2 py-0.5 rounded-full hover:bg-saffron/20 transition-colors">
                  Verify Now
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Subscription */}
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-white-off mb-4 flex items-center gap-2">
          <CreditCard size={18} /> Subscription
        </h2>
        <div className="flex items-center justify-between bg-navy/30 rounded-xl p-4 border border-white/5">
          <div>
            <p className="text-white-off font-semibold">{(user?.subscriptionTier as string) || 'Free'} Plan</p>
            <p className="text-gray-text text-xs mt-1">10 AI queries/month</p>
          </div>
          <button className="bg-saffron hover:bg-saffron-light text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all">
            Upgrade
          </button>
        </div>
      </div>
    </div>
  );
}
