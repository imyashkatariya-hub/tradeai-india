'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Mail, Phone, MapPin, Clock, MessageCircle, Send, ArrowRight, HelpCircle } from 'lucide-react';
import { FadeIn, ScrollReveal } from '@/components/motion';
import { motion } from 'framer-motion';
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
      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* FAQ Shortcut */}
        <FadeIn>
          <Link href="/faq" className="flex items-center gap-3 bg-blue-brand/8 border border-blue-brand/20 rounded-xl p-4 mb-10 hover:bg-blue-brand/12 transition-colors group">
            <HelpCircle size={20} className="text-blue-light flex-shrink-0" />
            <div className="flex-1">
              <p className="text-text-primary text-sm font-medium">Before reaching out, check our FAQ</p>
              <p className="text-text-secondary text-xs">Most common questions are already answered there.</p>
            </div>
            <ArrowRight size={16} className="text-blue-light group-hover:translate-x-1 transition-transform" />
          </Link>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="md:col-span-2">
            <FadeIn delay={0.1}>
              <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8">
                {submitted ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-green-brand/10 border border-green-light/20 flex items-center justify-center mx-auto mb-4">
                      <Send size={28} className="text-green-light" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-text-primary mb-2">Message Sent!</h3>
                    <p className="text-text-secondary text-sm">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
                    <button onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', phone: '', subject: '', message: '' }); }} className="mt-4 text-saffron text-sm font-medium hover:underline">
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="text-text-primary text-sm font-medium mb-1.5 block">Your Name</label>
                        <input
                          type="text" required
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Rajesh Kumar"
                          className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/40 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-text-primary text-sm font-medium mb-1.5 block">Email Address</label>
                        <input
                          type="email" required
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          placeholder="you@company.com"
                          className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/40 transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-text-primary text-sm font-medium mb-1.5 block">Phone Number <span className="text-text-secondary text-xs">(optional)</span></label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/40 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-text-primary text-sm font-medium mb-1.5 block">Inquiry Type</label>
                      <select
                        value={formData.subject}
                        onChange={e => setFormData({ ...formData, subject: e.target.value })}
                        required
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary text-sm focus:outline-none focus:border-saffron/40 transition-colors"
                      >
                        <option value="" className="bg-white">Select inquiry type...</option>
                        <option value="general" className="bg-white">General Inquiry</option>
                        <option value="support" className="bg-white">Technical Support</option>
                        <option value="sales" className="bg-white">Sales / Enterprise</option>
                        <option value="partnership" className="bg-white">Partnership / Business</option>
                        <option value="billing" className="bg-white">Billing & Plans</option>
                        <option value="press" className="bg-white">Press / Media</option>
                        <option value="feedback" className="bg-white">Feedback / Suggestion</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-text-primary text-sm font-medium mb-1.5 block">Message</label>
                      <textarea
                        required rows={5}
                        value={formData.message}
                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                        placeholder="How can we help you?"
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/40 resize-none transition-colors"
                      />
                    </div>
                    <button type="submit" className="bg-saffron hover:bg-saffron-light text-white px-8 py-3 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 btn-glow">
                      <MessageCircle size={16} /> Send Message
                    </button>
                  </form>
                )}
              </div>
            </FadeIn>
          </div>

          {/* Contact Info & Social */}
          <div className="space-y-4">
            {contactInfo.map((info, i) => (
              <ScrollReveal key={info.label} delay={i * 0.08}>
                <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0">
                      <Image src={info.iconSrc} alt={info.label} width={32} height={32} className="object-contain" />
                    </div>
                    <div>
                      <h4 className="text-text-primary text-sm font-semibold">{info.label}</h4>
                      <p className="text-text-secondary text-sm mt-0.5">{info.value}</p>
                      <p className="text-text-secondary/60 text-xs mt-0.5">{info.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}

            {/* Response time */}
            <ScrollReveal delay={0.4}>
              <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-5 border-green-light/20 bg-green-light/5">
                <div className="flex items-center gap-2 text-green-light text-sm font-medium">
                  <Clock size={16} />
                  Average response time: &lt;24 hours
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
