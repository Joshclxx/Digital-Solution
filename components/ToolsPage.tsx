'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, Layers, Palette,
  Calculator, Zap, Shield, Clock, MapPin,
  Star, Quote, CheckCircle,
} from 'lucide-react';
import { calculatePrice } from '@/lib/pricing';
import { useStore } from '@/store/useStore';

/* ──────────────────────────────────────
   Animation Variants
   ────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

/* ──────────────────────────────────────
   Testimonials
   ────────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote: 'Super dali mag-print dito at ang ganda ng quality! Perfect for my school projects.',
    name: 'Maria S.',
    role: 'College Student',
    rating: 5,
  },
  {
    quote: 'Best print shop sa area. The bulk pricing saved me a lot on our company documents.',
    name: 'Juan D.',
    role: 'Business Owner',
    rating: 5,
  },
  {
    quote: 'Ang bilis at maayos! ID pictures came out very professional. Will come back!',
    name: 'Angela R.',
    role: 'Job Applicant',
    rating: 5,
  },
];

/* ══════════════════════════════════════
   TOOLS PAGE COMPONENT
   ══════════════════════════════════════ */
export const ToolsPage = () => (
  <div className="min-h-screen bg-bg text-text overflow-x-hidden">
    <ToolsHero />
    <PricingCalculator />
    <SocialProof />
    <ToolsFooter />
  </div>
);



/* ──────────────────────────────────────
   Hero Section
   ────────────────────────────────────── */
const ToolsHero = () => (
  <section className="relative pt-20 pb-8 sm:pt-36 sm:pb-16 px-4 sm:px-6">
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-10 left-1/3 w-[500px] h-[500px] bg-indigo-500/15 dark:bg-indigo-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-400/15 dark:bg-violet-500/10 rounded-full blur-[100px]" />
    </div>

    <div className="max-w-5xl mx-auto text-center relative">
      <motion.div initial="hidden" animate="visible" variants={stagger}>
        <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8">
          <Sparkles size={14} />
          Print Tools
        </motion.div>

        <motion.h1
          variants={fadeUp}
          custom={1}
          className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-4 sm:mb-6"
        >
          Pricing & {' '}
          <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 dark:from-indigo-400 dark:via-indigo-500 dark:to-violet-500 bg-clip-text text-transparent">
            Estimation
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          custom={2}
          className="text-base sm:text-lg md:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed"
        >
          Calculate your print costs, get instant file estimates, and see why customers love us.
        </motion.p>
      </motion.div>
    </div>
  </section>
);

/* ──────────────────────────────────────
   Pricing Calculator
   ────────────────────────────────────── */
const PricingCalculator = () => {
  const pricing = useStore((s) => s.pricing);
  const [pages, setPages] = useState(10);
  const [mode, setMode] = useState<'bw' | 'colored'>('bw');
  const [coverage, setCoverage] = useState<'textOnly' | 'textWithImage' | 'fullImage'>('textOnly');

  const docCards = Object.entries(pricing).filter(([, c]) => c.category === 'Documents');
  const [selectedCard, setSelectedCard] = useState('');
  // Derive the active card: use selectedCard if it exists in pricing, otherwise fall back to first doc card
  const activeCard = (selectedCard && pricing[selectedCard]) ? selectedCard : docCards[0]?.[0] || '';
  const config = pricing[activeCard];

  let result = { pricePerPage: 0, totalPrice: 0, originalPrice: 0, discountLabel: undefined as string | undefined };
  if (config && config[mode]?.[coverage] !== undefined) {
    const basePrice = Number(config[mode]?.[coverage] || 0);
    result = calculatePrice(basePrice, pages, config.threshold || 100, config.bulkDiscount || 0);
  }

  return (
    <section id="pricing" className="py-12 sm:py-28 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="text-center mb-12"
        >
          <motion.p variants={fadeUp} custom={0} className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-3">
            Interactive
          </motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            Price Calculator
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="text-text-muted text-sm sm:text-base max-w-lg mx-auto">
            Configure your print order below and see the price update in real time.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-surface dark:bg-white/[0.04] backdrop-blur-xl rounded-2xl sm:rounded-[32px] border border-border/60 dark:border-white/10 p-4 sm:p-8 md:p-10 shadow-xl dark:shadow-2xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            {/* Controls */}
            <div className="space-y-6">
              {docCards.length > 0 && (
                <div>
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-2">Pricing Card</label>
                  <select
                    value={activeCard}
                    onChange={(e) => setSelectedCard(e.target.value)}
                    className="w-full px-4 py-3 bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-text text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/50"
                  >
                    {docCards.map(([name]) => (
                      <option key={name} value={name} className="bg-surface dark:bg-slate-900">{name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-2">
                  Number of Pages
                </label>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={pages}
                  onChange={(e) => setPages(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-text text-xl sm:text-2xl font-black text-center outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <input
                  type="range"
                  min={1}
                  max={500}
                  value={Math.min(pages, 500)}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="w-full mt-3 accent-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-2">Print Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMode('bw')}
                    className={`py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all border ${mode === 'bw'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                      : 'bg-surface-hover dark:bg-white/5 border-border dark:border-white/10 text-text-muted hover:bg-border dark:hover:bg-white/10'
                      }`}
                  >
                    <Layers size={16} />
                    B&W
                  </button>
                  <button
                    onClick={() => setMode('colored')}
                    className={`py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all border ${mode === 'colored'
                      ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-600/25'
                      : 'bg-surface-hover dark:bg-white/5 border-border dark:border-white/10 text-text-muted hover:bg-border dark:hover:bg-white/10'
                      }`}
                  >
                    <Palette size={16} />
                    Colored
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-2">Content Coverage</label>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {(['textOnly', 'textWithImage', 'fullImage'] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCoverage(c)}
                      className={`py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-[8px] sm:text-xs transition-all border uppercase tracking-wide ${coverage === c
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                        : 'bg-surface-hover dark:bg-white/[0.02] border-border dark:border-white/5 text-text-muted hover:bg-border dark:hover:bg-white/10'
                        }`}
                    >
                      {c.replace(/([A-Z])/g, ' $1').trim()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Display */}
            <div className="flex flex-col items-center justify-center text-center p-5 sm:p-8 bg-gradient-to-br from-indigo-500/8 to-violet-500/5 dark:from-indigo-600/10 dark:to-violet-600/5 rounded-2xl sm:rounded-[24px] border border-indigo-200/60 dark:border-indigo-500/10">
              <Calculator size={32} className="text-indigo-600 dark:text-indigo-400 mb-4" />
              <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] mb-2">Estimated Total</p>
              <div className="relative">
                {result.discountLabel && result.originalPrice > result.totalPrice && (
                  <p className="text-sm text-text-muted line-through font-bold mb-1">
                    ₱{result.originalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </p>
                )}
                <p className="text-3xl sm:text-5xl md:text-6xl font-black text-text tracking-tighter">
                  ₱{result.totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
              {result.discountLabel && (
                <span className="inline-block mt-3 px-3 py-1.5 bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20 rounded-full text-[10px] font-black uppercase tracking-wider">
                  {result.discountLabel}
                </span>
              )}
              {result.discountLabel && result.originalPrice > result.totalPrice && (
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                  You save ₱{(result.originalPrice - result.totalPrice).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              )}
              <p className="text-xs text-text-muted mt-4">
                ₱{result.pricePerPage.toFixed(2)} per page × {pages} pages
              </p>
              <div className="mt-6 pt-6 border-t border-border/20 dark:border-white/5 w-full">
                <p className="text-[9px] text-text-muted font-medium">
                  {config?.paperSize || 'Letter'} · {config?.paperType || 'Regular'} · Bulk at {config?.threshold || 100}+ pages
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────
   Social Proof / Why Choose Us
   ────────────────────────────────────── */
const SocialProof = () => (
  <section id="reviews" className="py-12 sm:py-28 px-3 sm:px-6 relative">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
        className="text-center mb-14"
      >
        <motion.p variants={fadeUp} custom={0} className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-3">
          Trusted by Customers
        </motion.p>
        <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
          Why Choose Joshclxx Digital Solution?
        </motion.h2>
        <motion.p variants={fadeUp} custom={2} className="text-text-muted text-sm sm:text-base max-w-lg mx-auto">
          We combine affordable pricing, fast turnaround, and premium quality to deliver the best printing experience.
        </motion.p>
      </motion.div>

      {/* Stats Strip */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 mb-10 sm:mb-14"
      >
        {[
          { value: '1,000+', label: 'Documents Printed' },
          { value: '500+', label: 'Happy Customers' },
          { value: '₱3', label: 'Starting Price' },
          { value: '5★', label: 'Customer Rating' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            variants={fadeUp}
            custom={i}
            className="text-center p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-surface dark:bg-white/[0.03] border border-border/40 dark:border-white/5 shadow-sm"
          >
            <p className="text-xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{stat.value}</p>
            <p className="text-[10px] sm:text-xs text-text-muted font-bold mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Testimonials */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={stagger}
        className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5"
      >
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            variants={fadeUp}
            custom={i}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-[28px] bg-surface dark:bg-white/[0.03] border border-border/50 dark:border-white/5 hover:border-border dark:hover:border-white/10 transition-all shadow-sm hover:shadow-md"
          >
            <Quote size={24} className="text-indigo-600/30 dark:text-indigo-400/30 mb-4" />
            <p className="text-sm text-text leading-relaxed font-medium mb-5">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div className="flex items-center gap-1 mb-3">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} size={14} className="text-amber-500 fill-amber-500" />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-black">
                {t.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-black text-text">{t.name}</p>
                <p className="text-xs text-text-muted">{t.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Quality Promise */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-8 sm:mt-12 p-5 sm:p-8 rounded-2xl sm:rounded-[28px] bg-gradient-to-r from-indigo-50 via-violet-50/60 to-indigo-50 dark:from-indigo-600/5 dark:via-violet-600/5 dark:to-indigo-600/5 border border-indigo-200/50 dark:border-indigo-500/10 text-center"
      >
        <div className="grid grid-cols-2 sm:flex sm:flex-row items-center justify-center gap-3 sm:gap-10">
          {[
            { icon: CheckCircle, text: 'Affordable bulk pricing' },
            { icon: CheckCircle, text: 'Same-day turnaround' },
            { icon: CheckCircle, text: 'Premium print quality' },
            { icon: CheckCircle, text: 'Walk-in friendly' },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <item.icon size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-text">{item.text}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
);

/* ──────────────────────────────────────
   Footer
   ────────────────────────────────────── */
const ToolsFooter = () => (
  <footer className="border-t border-border/20 dark:border-white/5 py-10 px-4 sm:px-6">
    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-7 h-7 object-contain rounded-lg" />
        <span className="font-black text-sm text-text tracking-tight">Joshclxx Digital Solution</span>
        <span className="text-[10px] text-text-muted font-medium">© {new Date().getFullYear()}</span>
      </div>
      <div className="flex items-center gap-6">
        <a href="/" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Home</a>
        <a href="/ebooks" className="text-xs text-text-muted hover:text-text transition-colors font-medium">eBooks</a>
        <a href="#pricing" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Pricing</a>
      </div>
    </div>
  </footer>
);
