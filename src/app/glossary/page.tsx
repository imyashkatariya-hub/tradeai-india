'use client';

import { useState, useMemo } from 'react';
import PublicPageLayout from '@/components/PublicPageLayout';
import { FadeIn, ScrollReveal } from '@/components/motion';
import { Search, BookOpen, ArrowRight } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/lib/glossary-data';
import Link from 'next/link';

const categoryFilters = ['All', 'Customs', 'Shipping', 'Finance', 'Compliance', 'Documentation'] as const;

const categoryColors: Record<string, string> = {
  Customs: 'badge-saffron',
  Shipping: 'badge-blue',
  Finance: 'badge-green',
  Compliance: 'badge-purple',
  Documentation: 'badge-gold',
};

export default function GlossaryPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    return GLOSSARY_TERMS.filter((term) => {
      const matchesCat = activeCategory === 'All' || term.category === activeCategory;
      const matchesSearch = search === '' ||
        term.term.toLowerCase().includes(search.toLowerCase()) ||
        term.definition.toLowerCase().includes(search.toLowerCase()) ||
        term.hindi.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [search, activeCategory]);

  // Group by first letter
  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((term) => {
      const letter = term.term[0].toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(term);
    });
    return groups;
  }, [filtered]);

  const letters = Object.keys(grouped).sort();

  // All possible letters for jump bar
  const allLetters = useMemo(() => {
    const set = new Set<string>();
    GLOSSARY_TERMS.forEach((t) => set.add(t.term[0].toUpperCase()));
    return Array.from(set).sort();
  }, []);

  return (
    <PublicPageLayout title="Trade Glossary" subtitle="50+ essential import/export terms explained in English and Hindi.">
      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Search */}
        <FadeIn>
          <div className="relative mb-6">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              placeholder="Search terms in English or Hindi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-border-light rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:border-blue-brand/50 focus:outline-none transition-colors text-sm"
            />
          </div>
        </FadeIn>

        {/* Category filters */}
        <FadeIn delay={0.1}>
          <div className="flex flex-wrap gap-2 mb-6">
            {categoryFilters.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? 'bg-saffron/15 text-saffron border border-saffron/30'
                    : 'bg-gray-50 text-text-secondary border border-border-light hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </FadeIn>

        {/* A-Z Jump Bar */}
        <FadeIn delay={0.15}>
          <div className="flex flex-wrap gap-1 mb-10">
            {allLetters.map((letter) => {
              const hasResults = grouped[letter] && grouped[letter].length > 0;
              return (
                <a
                  key={letter}
                  href={hasResults ? `#letter-${letter}` : undefined}
                  className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold transition-colors ${
                    hasResults
                      ? 'bg-gray-50 text-text-primary hover:bg-saffron/20 hover:text-saffron border border-border-light'
                      : 'bg-gray-50 text-text-secondary/30 border border-border-light cursor-not-allowed'
                  }`}
                >
                  {letter}
                </a>
              );
            })}
          </div>
        </FadeIn>

        {/* Terms */}
        {letters.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            <BookOpen size={32} className="mx-auto mb-3 opacity-50" />
            <p>No terms match your search. Try different keywords.</p>
          </div>
        ) : (
          letters.map((letter) => (
            <div key={letter} id={`letter-${letter}`} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="font-heading text-2xl font-extrabold text-saffron">{letter}</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>
              <div className="space-y-3">
                {grouped[letter].map((term) => (
                  <ScrollReveal key={term.term}>
                    <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-5 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h3 className="font-heading font-bold text-text-primary">{term.term}</h3>
                          <span className="text-saffron/60 text-xs">({term.hindi})</span>
                        </div>
                        <span className={`badge ${categoryColors[term.category]} flex-shrink-0`}>
                          {term.category}
                        </span>
                      </div>
                      <p className="text-text-secondary text-sm leading-relaxed">{term.definition}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          ))
        )}

        {/* CTA */}
        <ScrollReveal>
          <div className="mt-12 text-center bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8">
            <h3 className="font-heading text-xl font-bold text-text-primary mb-2">Missing a term?</h3>
            <p className="text-text-secondary text-sm mb-6">Suggest a trade term and we&apos;ll add it to the glossary.</p>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all btn-glow">
              Suggest a Term <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </PublicPageLayout>
  );
}
