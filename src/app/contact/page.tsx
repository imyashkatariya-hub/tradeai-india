'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Mail, Phone, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const contactInfo = [
  { icon: Mail, label: 'Email', value: 'support@tradeai.in', desc: 'We reply within 24 hours' },
  { icon: Phone, label: 'Phone', value: '+91 90000 00000', desc: 'Mon–Sat, 9 AM – 6 PM IST' },
  { icon: MapPin, label: 'Address', value: 'Mumbai, Maharashtra, India', desc: 'Registered office' },
  { icon: Clock, label: 'Business Hours', value: 'Mon – Sat, 9:00 AM – 6:00 PM IST', desc: 'Closed on Sundays & public holidays' },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <PublicPageLayout title="Contact Us" subtitle="Have a question? We'd love to hear from you. Send us a message and we'll respond as soon as possible.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Form */}
        <div className="md:col-span-2">
          <div className="glass-card rounded-2xl p-8">
            {submitted ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-green-brand/10 border border-green-light/20 flex items-center justify-center mx-auto mb-4">
                  <Send size={28} className="text-green-light" />
                </div>
                <h3 className="font-heading text-xl font-bold text-white-off mb-2">Message Sent!</h3>
                <p className="text-gray-text text-sm">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
                <button onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }} className="mt-4 text-saffron text-sm font-medium hover:underline">
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-white-off text-sm font-medium mb-1.5 block">Your Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Rajesh Kumar"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white-off text-sm placeholder:text-gray-text/50 focus:outline-none focus:border-saffron/40 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-white-off text-sm font-medium mb-1.5 block">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white-off text-sm placeholder:text-gray-text/50 focus:outline-none focus:border-saffron/40 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-white-off text-sm font-medium mb-1.5 block">Subject</label>
                  <select
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white-off text-sm focus:outline-none focus:border-saffron/40 transition-colors"
                  >
                    <option value="" className="bg-navy">Select a topic...</option>
                    <option value="general" className="bg-navy">General Inquiry</option>
                    <option value="support" className="bg-navy">Technical Support</option>
                    <option value="billing" className="bg-navy">Billing & Plans</option>
                    <option value="partnership" className="bg-navy">Partnership / Business</option>
                    <option value="feedback" className="bg-navy">Feedback / Suggestion</option>
                    <option value="enterprise" className="bg-navy">Enterprise Sales</option>
                  </select>
                </div>
                <div>
                  <label className="text-white-off text-sm font-medium mb-1.5 block">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    placeholder="How can we help you?"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white-off text-sm placeholder:text-gray-text/50 focus:outline-none focus:border-saffron/40 resize-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-saffron hover:bg-saffron-light text-white px-8 py-3 rounded-xl font-semibold text-sm transition-all flex items-center gap-2"
                >
                  <MessageCircle size={16} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          {contactInfo.map((info, i) => (
            <motion.div
              key={info.label}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="glass-card rounded-xl p-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0">
                  <info.icon size={16} className="text-saffron" />
                </div>
                <div>
                  <h4 className="text-white-off text-sm font-semibold">{info.label}</h4>
                  <p className="text-gray-text text-sm mt-0.5">{info.value}</p>
                  <p className="text-gray-text/60 text-xs mt-0.5">{info.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </PublicPageLayout>
  );
}
