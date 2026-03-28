'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Sparkles, Upload, Layers, Palette,
  Calculator, Zap, Shield, Clock, MapPin,
  Star, Quote, CheckCircle,
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { analyzeFile } from '@/lib/pdf-analyzer';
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
    <FileEstimator />
    <ToolsFooter />
  </div>
);



/* ──────────────────────────────────────
   Hero Section
   ────────────────────────────────────── */
const ToolsHero = () => (
  <section className="relative pt-28 pb-12 sm:pt-36 sm:pb-16 px-4 sm:px-6">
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
          className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6"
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
  const [selectedCard, setSelectedCard] = useState(docCards[0]?.[0] || '');
  const config = pricing[selectedCard];

  let result = { pricePerPage: 0, totalPrice: 0, originalPrice: 0, discountLabel: undefined as string | undefined };
  if (config && config[mode]?.[coverage] !== undefined) {
    const basePrice = Number(config[mode]?.[coverage] || 0);
    result = calculatePrice(basePrice, pages, config.threshold || 100, config.bulkDiscount || 0);
  }

  return (
    <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6">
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
          className="bg-surface dark:bg-white/[0.04] backdrop-blur-xl rounded-[32px] border border-border/60 dark:border-white/10 p-6 sm:p-8 md:p-10 shadow-xl dark:shadow-2xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Controls */}
            <div className="space-y-6">
              {docCards.length > 0 && (
                <div>
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider block mb-2">Pricing Card</label>
                  <select
                    value={selectedCard}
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
                  className="w-full px-4 py-3 bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-text text-2xl font-black text-center outline-none focus:ring-2 focus:ring-indigo-500/50"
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
                <div className="grid grid-cols-3 gap-2">
                  {(['textOnly', 'textWithImage', 'fullImage'] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCoverage(c)}
                      className={`py-2.5 rounded-xl font-bold text-[10px] sm:text-xs transition-all border uppercase tracking-wide ${coverage === c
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
            <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-gradient-to-br from-indigo-500/8 to-violet-500/5 dark:from-indigo-600/10 dark:to-violet-600/5 rounded-[24px] border border-indigo-200/60 dark:border-indigo-500/10">
              <Calculator size={32} className="text-indigo-600 dark:text-indigo-400 mb-4" />
              <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] mb-2">Estimated Total</p>
              <div className="relative">
                {result.discountLabel && result.originalPrice > result.totalPrice && (
                  <p className="text-sm text-text-muted line-through font-bold mb-1">
                    ₱{result.originalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </p>
                )}
                <p className="text-5xl sm:text-6xl font-black text-text tracking-tighter">
                  ₱{result.totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
              {result.discountLabel && (
                <span className="inline-block mt-3 px-3 py-1.5 bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20 rounded-full text-[10px] font-black uppercase tracking-wider">
                  {result.discountLabel}
                </span>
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
  <section id="reviews" className="py-20 sm:py-28 px-4 sm:px-6 relative">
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
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14"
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
            className="text-center p-5 rounded-2xl bg-surface dark:bg-white/[0.03] border border-border/40 dark:border-white/5 shadow-sm"
          >
            <p className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">{stat.value}</p>
            <p className="text-xs text-text-muted font-bold mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Testimonials */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={stagger}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            variants={fadeUp}
            custom={i}
            className="p-6 sm:p-7 rounded-[28px] bg-surface dark:bg-white/[0.03] border border-border/50 dark:border-white/5 hover:border-border dark:hover:border-white/10 transition-all shadow-sm hover:shadow-md"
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
        className="mt-12 p-6 sm:p-8 rounded-[28px] bg-gradient-to-r from-indigo-50 via-violet-50/60 to-indigo-50 dark:from-indigo-600/5 dark:via-violet-600/5 dark:to-indigo-600/5 border border-indigo-200/50 dark:border-indigo-500/10 text-center"
      >
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
          {[
            { icon: CheckCircle, text: 'Affordable bulk pricing' },
            { icon: CheckCircle, text: 'Same-day turnaround' },
            { icon: CheckCircle, text: 'Premium print quality' },
            { icon: CheckCircle, text: 'Walk-in friendly' },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <item.icon size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-sm font-bold text-text">{item.text}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
);

/* ──────────────────────────────────────
   File Estimator (Drop a File)
   ────────────────────────────────────── */
const FileEstimator = () => {
  const pricing = useStore((s) => s.pricing);
  const [isScanning, setIsScanning] = useState(false);
  const [estimate, setEstimate] = useState<{
    fileName: string;
    pages: number;
    size: string;
    coverage: string;
    bwTotal: number;
    coloredTotal: number;
    bwPerPage: number;
    coloredPerPage: number;
    bwDiscount?: string;
    coloredDiscount?: string;
  } | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];
      setIsScanning(true);
      setEstimate(null);

      try {
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isImage = file.type.startsWith('image/');
        let pageCount = 1;
        let detectedSize = 'Letter';
        let coverageType: 'textOnly' | 'textWithImage' | 'fullImage' = isImage ? 'fullImage' : 'textWithImage';

        if (isPdf) {
          const analysis = await analyzeFile(file);
          pageCount = analysis.pageCount;
          detectedSize = analysis.detectedSize;
          coverageType = analysis.coverageType;
        }

        const docCards = Object.entries(pricing).filter(([, c]) => c.category === 'Documents');
        const match = docCards.find(([, c]) => c.paperSize === detectedSize) || docCards[0];

        if (match) {
          const [, config] = match;
          const bwBase = Number(config.bw?.[coverageType] || 0);
          const colorBase = Number(config.colored?.[coverageType] || 0);
          const bwResult = calculatePrice(bwBase, pageCount, config.threshold || 100, config.bulkDiscount || 0);
          const colorResult = calculatePrice(colorBase, pageCount, config.threshold || 100, config.bulkDiscount || 0);

          setEstimate({
            fileName: file.name,
            pages: pageCount,
            size: detectedSize,
            coverage: coverageType.replace(/([A-Z])/g, ' $1').trim(),
            bwTotal: bwResult.totalPrice,
            coloredTotal: colorResult.totalPrice,
            bwPerPage: bwResult.pricePerPage,
            coloredPerPage: colorResult.pricePerPage,
            bwDiscount: bwResult.discountLabel,
            coloredDiscount: colorResult.discountLabel,
          });
        }
      } catch {
        setEstimate(null);
      } finally {
        setIsScanning(false);
      }
    },
    [pricing]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    disabled: isScanning,
  });

  return (
    <section id="estimator" className="py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="text-center mb-12"
        >
          <motion.p variants={fadeUp} custom={0} className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-3">
            Try It Now
          </motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            Drop a File to Estimate
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="text-text-muted text-sm sm:text-base max-w-lg mx-auto">
            Upload any file — PDFs, images, or documents — and we&apos;ll instantly give you a price estimate.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`relative border-4 border-dashed rounded-[32px] p-10 sm:p-16 transition-all cursor-pointer flex flex-col items-center justify-center gap-5 bg-slate-50 dark:bg-white/[0.02] shadow-sm ${isDragActive
              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 scale-[1.01]'
              : 'border-slate-200 dark:border-white/10 hover:border-indigo-400 dark:hover:border-white/20'
              } ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <div className="p-4 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-500/30">
              <Upload size={28} />
            </div>
            <div className="text-center">
              <p className="text-xl font-black text-text tracking-tight">
                {isDragActive ? 'Drop to analyze' : 'Drop a file or image to upload'}
              </p>
              <p className="text-xs font-bold text-text-muted mt-2 max-w-xs mx-auto">
                We&apos;ll detect pages, size, and coverage automatically — no sign-in needed.
              </p>
            </div>

            {isScanning && (
              <div className="absolute inset-0 rounded-[32px] bg-bg/80 backdrop-blur-md flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-bold text-text">Analyzing your file...</p>
              </div>
            )}
          </div>

          {/* Results */}
          {estimate && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 bg-surface dark:bg-white/[0.04] backdrop-blur-xl rounded-[28px] border border-border dark:border-white/10 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <FileText size={18} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-black text-text text-lg truncate flex-1 min-w-0">{estimate.fileName}</h3>
              </div>

              {/* Detection Badges */}
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="px-3 py-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {estimate.pages} Pages
                </span>
                <span className="px-3 py-1.5 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {estimate.size}
                </span>
                <span className="px-3 py-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {estimate.coverage}
                </span>
              </div>

              {/* Price Estimates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-surface-hover dark:bg-white/[0.03] border border-border/20 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-3">
                    <Layers size={14} className="text-text-muted" />
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">B&W Print</span>
                  </div>
                  <p className="text-3xl font-black text-text tracking-tighter">
                    ₱{estimate.bwTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] text-text-muted mt-1">₱{estimate.bwPerPage.toFixed(2)}/page</p>
                  {estimate.bwDiscount && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-full text-[9px] font-bold">
                      {estimate.bwDiscount}
                    </span>
                  )}
                </div>
                <div className="p-5 rounded-2xl bg-surface-hover dark:bg-white/[0.03] border border-border/20 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-3">
                    <Palette size={14} className="text-orange-600 dark:text-orange-400" />
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">Colored Print</span>
                  </div>
                  <p className="text-3xl font-black text-text tracking-tighter">
                    ₱{estimate.coloredTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] text-text-muted mt-1">₱{estimate.coloredPerPage.toFixed(2)}/page</p>
                  {estimate.coloredDiscount && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-full text-[9px] font-bold">
                      {estimate.coloredDiscount}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[10px] text-text-muted text-center mt-5">
                Estimates based on current pricing. Visit the shop for exact quotes.
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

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
        <a href="#estimator" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Estimator</a>
      </div>
    </div>
  </footer>
);
