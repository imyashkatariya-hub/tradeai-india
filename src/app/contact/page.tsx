'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { MessageCircle, Send, ArrowRight, HelpCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const contactInfo = [
  { iconSrc: '/icons/3d/contact-email.png', label: 'Email', value: 'hello@tradeai.in', desc: 'We reply within 24 hours' },
  { iconSrc: '/icons/3d/contact-phone.png', label: 'Phone', value: '+91 90000 00000', desc: 'Mon-Sat, 9 AM - 6 PM IST' },
  { iconSrc: '/icons/3d/contact-location.png', label: 'Address', value: 'Mumbai, Maharashtra, India', desc: 'Registered office' },
  { iconSrc: '/icons/3d/contact-hours.png', label: 'Business Hours', value: 'Mon-Sat, 9:00 AM - 6:00 PM IST', desc: 'Closed on Sundays & public holidays' },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <PublicPageLayout title="Contact Us" subtitle="Have a question? We'd love to hear from you. Send us a message and we'll respond within 24 hours.">
      <div className="max-w-[1200px] mx-auto px-6 pb-20">
        {/* FAQ Shortcut */}
        <Link href="/faq" className="flex items-center gap-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 mb-10 hover:bg-[#DBEAFE] transition-colors group">
          <HelpCircle size={20} className="text-[#2563EB] flex-shrink-0" />
          <div className="flex-1">
            <p className="text-[#1E293B] text-sm font-medium">Before reaching out, check our FAQ</p>
            <p className="text-[#64748B] text-xs">Most common questions are already answered there.</p>
          </div>
          <ArrowRight size={16} className="text-[#2563EB] group-hover:translate-x-1 transition-transform" />
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="md:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-4">
                    <Send size={28} className="text-green-600" />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#1E293B] mb-2">Message Sent!</h3>
                  <p className="text-[15px] text-[#64748B]">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
                  <button onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', phone: '', subject: '', message: '' }); }} className="mt-4 text-[#2563EB] text-sm font-medium hover:underline">
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-[#1E293B] text-sm font-medium mb-1.5 block">Your Name</label>
                      <input
                        type="text" required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Rajesh Kumar"
                        className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-[#1E293B] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[#1E293B] text-sm font-medium mb-1.5 block">Email Address</label>
                      <input
                        type="email" required
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-[#1E293B] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[#1E293B] text-sm font-medium mb-1.5 block">Phone Number <span className="text-[#64748B] text-xs">(optional)</span></label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-[#1E293B] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[#1E293B] text-sm font-medium mb-1.5 block">Inquiry Type</label>
                    <select
                      value={formData.subject}
                      onChange={e => setFormData({ ...formData, subject: e.target.value })}
                      required
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-[#1E293B] text-sm focus:outline-none focus:border-[#2563EB] transition-colors"
                    >
                      <option value="">Select inquiry type...</option>
                      <option value="general">General Inquiry</option>
                      <option value="support">Technical Support</option>
                      <option value="sales">Sales / Enterprise</option>
                      <option value="partnership">Partnership / Business</option>
                      <option value="billing">Billing & Plans</option>
                      <option value="press">Press / Media</option>
                      <option value="feedback">Feedback / Suggestion</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[#1E293B] text-sm font-medium mb-1.5 block">Message</label>
                    <textarea
                      required rows={5}
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can we help you?"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-[#1E293B] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] resize-none transition-colors"
                    />
                  </div>
                  <button type="submit" className="bg-[#F5BA31] hover:bg-[#e5ad2e] text-black px-8 py-3 rounded-lg font-bold text-sm transition-colors flex items-center gap-2">
                    <MessageCircle size={16} /> Send Message
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Contact Info & Social */}
          <div className="space-y-4">
            {contactInfo.map((info) => (
              <div key={info.label} className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
                    <Image src={info.iconSrc} alt={info.label} width={32} height={32} className="object-contain" />
                  </div>
                  <div>
                    <h4 className="text-[#1E293B] text-sm font-semibold">{info.label}</h4>
                    <p className="text-[#64748B] text-sm mt-0.5">{info.value}</p>
                    <p className="text-[#94A3B8] text-xs mt-0.5">{info.desc}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* Response time */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-5">
              <div className="flex items-center gap-2 text-green-700 text-sm font-medium">
                <Clock size={16} />
                Average response time: &lt;24 hours
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
