'use client';

import { useState, useMemo } from 'react';
import PublicPageLayout from '@/components/PublicPageLayout';
import { Search, ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';

const categories = ['All', 'Getting Started', 'AI Tools', 'Pricing & Plans', 'Data & Security', 'Trade & Compliance'] as const;

const faqs: { category: string; question: string; answer: string }[] = [
  // Getting Started
  { category: 'Getting Started', question: 'What is TradeAI India?', answer: 'TradeAI India is an AI-powered platform designed for Indian importers and exporters. It offers 10 specialized AI tools — from HS code classification to customs duty calculation — plus a verified marketplace and TradeGuide AI assistant. Available in both Hindi and English.' },
  { category: 'Getting Started', question: 'How do I create an account?', answer: 'Click "Start Free" on the homepage and fill in your basic details. You\'ll get 10 free AI queries per month immediately. For marketplace access and verified badge, add your GSTIN and IEC during registration or later from Settings.' },
  { category: 'Getting Started', question: 'Do I need an IEC or GSTIN to use TradeAI?', answer: 'No! You can use all 10 AI tools without any trade documentation. However, adding your IEC (Import Export Code) and GSTIN unlocks the verified trader badge, marketplace access, and enhanced trust features.' },
  { category: 'Getting Started', question: 'What is Demo Mode?', answer: 'When the AI service is temporarily unavailable, TradeAI automatically switches to Demo Mode. You\'ll see sample results that show you what the tool can do. Demo Mode results are clearly labeled and should not be used for actual trade decisions.' },
  { category: 'Getting Started', question: 'Is TradeAI available in Hindi?', answer: 'Haan bilkul! TradeGuide AI fully supports Hindi and Hinglish. You can ask questions like "Mujhe cotton shirts export karne hain" and get responses in Hindi. The interface is in English, but AI interactions support both languages.' },

  // AI Tools
  { category: 'AI Tools', question: 'How accurate are the HS code classifications?', answer: 'Our AI is trained on official CBIC and WCO harmonized system data, achieving 95%+ accuracy on standard product classifications. Every result includes a confidence score (HIGH/MEDIUM/LOW) so you can assess reliability. For complex or ambiguous products, we recommend verification with your CHA.' },
  { category: 'AI Tools', question: 'Does the Duty Calculator use live exchange rates?', answer: 'Yes! Our Duty Calculator, Landed Cost Calculator, Freight Predictor, and Trade Finance tools all use live exchange rates that refresh every 30 minutes. Rates are sourced from the Open Exchange Rates API with automatic fallback systems.' },
  { category: 'AI Tools', question: 'Can I upload documents for checking?', answer: 'Yes! The Document Checker supports PDF and image uploads (JPEG, PNG, WEBP up to 10MB). You can either paste document text or upload the actual document file. The AI will verify against 150+ compliance rules and flag any issues.' },
  { category: 'AI Tools', question: 'What data sources does TradeAI use?', answer: 'TradeAI pulls data from official sources including CBIC (customs tariff), DGFT (foreign trade policy), WCO (HS nomenclature), OFAC/UN/EU (sanctions lists), and live shipping rate APIs. Every result includes source attribution and timestamps.' },
  { category: 'AI Tools', question: 'How is TradeAI different from ChatGPT?', answer: 'Unlike generic AI, TradeAI is purpose-built for Indian trade. It uses live exchange rates (not training data), has specialized prompts for each trade function, includes India-specific regulations (BCD, SWS, IGST, DGFT policies), and outputs structured results with confidence scores. ChatGPT guesses rates; TradeAI uses live ones.' },

  // Pricing & Plans
  { category: 'Pricing & Plans', question: 'Is TradeAI really free?', answer: 'Yes! The Free plan gives you 10 AI queries per month across all tools — no credit card required, no trial period. It\'s free forever. When you need more queries, upgrade to Starter (₹999/mo) or Pro (₹2,999/mo).' },
  { category: 'Pricing & Plans', question: 'What happens when I run out of queries?', answer: 'When your monthly query limit is reached, you\'ll see a usage bar showing 100% used. You can either wait for the next billing cycle to reset your queries or upgrade to a higher plan for more (or unlimited) queries.' },
  { category: 'Pricing & Plans', question: 'Can I upgrade or downgrade anytime?', answer: 'Yes! You can upgrade your plan instantly and the new limits apply immediately. Downgrading takes effect at the start of your next billing cycle. No lock-in contracts, cancel anytime.' },
  { category: 'Pricing & Plans', question: 'Do you offer annual discounts?', answer: 'Yes! Annual plans offer approximately 20% savings compared to monthly billing. Contact us at hello@tradeai.in for annual pricing or enterprise custom quotes.' },

  // Data & Security
  { category: 'Data & Security', question: 'Is my trade data secure?', answer: 'Absolutely. We use 256-bit AES encryption for all data in transit and at rest. Your query data is processed in real-time and not stored after you receive results. We comply with India\'s Digital Personal Data Protection Act (DPDPA) 2023.' },
  { category: 'Data & Security', question: 'Does TradeAI store my queries?', answer: 'No. AI queries are processed in real-time and the content is not persisted after results are returned. We only store your account information (name, email, company) and usage counts — never your actual trade queries or product details.' },
  { category: 'Data & Security', question: 'Is the AI trained on my data?', answer: 'No. TradeAI uses Anthropic\'s Claude AI which does not train on user inputs. Your trade queries, product descriptions, and business data are never used to train AI models. Your competitive information stays completely private.' },

  // Trade & Compliance
  { category: 'Trade & Compliance', question: 'Should I rely solely on TradeAI for customs compliance?', answer: 'TradeAI is a powerful starting point and time-saver, but we recommend verifying critical decisions with your Customs House Agent (CHA) or trade consultant. Our AI provides confidence scores to help you gauge when professional verification is advisable.' },
  { category: 'Trade & Compliance', question: 'Does TradeAI cover FTA (Free Trade Agreement) benefits?', answer: 'Yes! The Duty Calculator considers applicable FTAs like India-ASEAN, India-Japan CEPA, India-UAE CEPA, and others. When you specify the origin country, it automatically checks for preferential duty rates under relevant trade agreements.' },
  { category: 'Trade & Compliance', question: 'How often is the customs duty data updated?', answer: 'Our customs tariff database is updated whenever CBIC issues new notifications or budget changes. Exchange rates refresh every 30 minutes. The AI\'s knowledge of regulations is regularly updated to reflect the latest DGFT and CBIC circulars.' },
  { category: 'Trade & Compliance', question: 'Can TradeAI help with SCOMET items?', answer: 'Yes, the Sanctions Checker can flag items that may fall under SCOMET (Special Chemicals, Organisms, Materials, Equipment, and Technologies) regulations. However, for SCOMET license applications, you should work directly with DGFT.' },
];

export default function FAQPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory = activeCategory === 'All' || faq.category === activeCategory;
      const matchesSearch = search === '' ||
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  return (
    <PublicPageLayout title="Frequently Asked Questions" subtitle="Everything you need to know about TradeAI India. Can't find an answer? Contact us.">
      <div className="max-w-[800px] mx-auto px-6 pb-20">
        {/* Search */}
        <div className="relative mb-8">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-[#1E293B] placeholder:text-gray-400 focus:border-[#2563EB] focus:outline-none transition-colors text-sm"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setOpenFaq(null); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white text-[#64748B] border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, i) => (
            <div key={faq.question} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-[#1E293B] pr-4 text-[15px]">{faq.question}</span>
                <ChevronDown
                  size={18}
                  className={`text-[#64748B] flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5 text-[15px] text-[#64748B] leading-relaxed border-t border-gray-100">
                  <p className="pt-4">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredFaqs.length === 0 && (
          <div className="text-center py-12 text-[#64748B]">
            <p>No questions match your search. Try different keywords.</p>
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 text-center bg-white border border-gray-200 rounded-xl shadow-sm p-8">
          <h3 className="font-heading text-[24px] font-bold text-[#1E293B] mb-2">Still have questions?</h3>
          <p className="text-[15px] text-[#64748B] mb-6">Our team is here to help. Reach out and we&apos;ll respond within 24 hours.</p>
          <Link href="/contact" className="inline-flex items-center gap-2 bg-[#F5BA31] hover:bg-[#e5ad2e] text-black px-6 py-3 rounded-lg font-bold transition-colors">
            Contact Us <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
