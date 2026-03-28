'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, Sparkles, Layers,
  Calculator, Zap, Shield, Clock, X, MapPin,
  MessageSquare, Send, BookOpen, ShoppingCart, Tag,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { useStore } from '@/store/useStore';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { DigitalCategory, DigitalProduct } from '@/store/useStore';
import { AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { AuthModal } from '@/components/AuthModal';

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

/* Products are now loaded from the Zustand store — managed via Admin Panel */

/* ──────────────────────────────────────
   Trust Badge Data
   ────────────────────────────────────── */
const TRUST_BADGES = [
  { icon: Clock, title: 'Same-Day Service', desc: 'Walk in, pick up today' },
  { icon: Zap, title: 'Rush Orders', desc: 'Need it fast? We\'ve got you' },
  { icon: MapPin, title: 'Local Shop', desc: 'Trusted community partner' },
  { icon: Shield, title: 'Quality Guaranteed', desc: 'Crisp prints, every time' },
];

/* ──────────────────────────────────────
   Category Styles (for digital products)
   ────────────────────────────────────── */
const CATEGORY_COLORS: Record<string, string> = {
  'For Kids': 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
  'Elementary': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  'High School': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  'College': 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  'Parenting': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  'Business': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
};

const BADGE_COLORS: Record<string, string> = {
  'Best Seller': 'bg-amber-500',
  'Popular': 'bg-emerald-500',
  'New': 'bg-indigo-600',
  'Essential': 'bg-rose-500',
  'Textbook': 'bg-violet-600',
};



/* ──────────────────────────────────────
   Promo Banner Carousel Data
   ────────────────────────────────────── */
const PROMO_SLIDES: {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  video?: string; // Optional: path to .mp4 in /public/banners/
  href: string;
}[] = [
  {
    id: 'promo-video',
    title: 'Joshclxx Digital Solution',
    subtitle: 'Your Complete Print & Digital Partner',
    image: '/banners/promo-video-poster.png',
    video: '/banners/promo-video.mp4',
    href: '#products',
  },
  {
    id: 'print',
    title: 'Premium Printing Services',
    subtitle: 'Documents • Photos • IDs • Stickers',
    image: '/banners/print-services.jpg',
    href: '#products',
  },
  {
    id: 'digital',
    title: 'Digital Library',
    subtitle: '25+ eBooks & Study Materials',
    image: '/banners/digital-products.jpg',
    href: '/ebooks',
  },
  {
    id: 'discount',
    title: 'Student & Bulk Discounts',
    subtitle: 'Up to 10% off • Special student rates',
    image: '/banners/student-discount.jpg',
    href: '/tools',
  },
];

/* ──────────────────────────────────────
   3D Coverflow Carousel Component
   ────────────────────────────────────── */
const PromoBannerCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const len = PROMO_SLIDES.length;

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % len);
  }, [len]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + len) % len);
  }, [len]);

  // Auto-play — longer delay for video slides
  useEffect(() => {
    if (isPaused) return;
    const isVideo = !!PROMO_SLIDES[current]?.video;
    const delay = isVideo ? 12000 : 5000;
    const timer = setInterval(next, delay);
    return () => clearInterval(timer);
  }, [isPaused, next, current]);

  // Touch swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setIsPaused(true);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    setTouchStart(null);
    setIsPaused(false);
  };

  // Get indices for left, center, right
  const getIdx = (offset: number) => (current + offset + len) % len;
  const leftIdx = getIdx(-1);
  const rightIdx = getIdx(1);

  // Card styles for each position
  const cardPositions = {
    left: {
      x: '-65%',
      rotateY: 35,
      scale: 0.8,
      opacity: 0.6,
    },
    center: {
      x: '0%',
      rotateY: 0,
      scale: 1,
      opacity: 1,
    },
    right: {
      x: '65%',
      rotateY: -35,
      scale: 0.8,
      opacity: 0.6,
    },
  };

  const getPosition = (idx: number): 'left' | 'center' | 'right' | 'hidden' => {
    if (idx === current) return 'center';
    if (idx === leftIdx) return 'left';
    if (idx === rightIdx) return 'right';
    return 'hidden';
  };

  return (
    <section
      className="relative pt-[88px] sm:pt-[96px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Section background — uses CSS variables for guaranteed theme sync */}
      <div className="border-y border-border/30 py-10 sm:py-14 md:py-16 overflow-hidden" style={{ backgroundColor: 'var(--bg)' }}>
        {/* Title */}
        <div className="text-center mb-8 sm:mb-10 px-4">
          <motion.h2
            key={PROMO_SLIDES[current].title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display tracking-wide text-text leading-[1.05] uppercase"
          >
            {PROMO_SLIDES[current].title}
          </motion.h2>
          <motion.p
            key={PROMO_SLIDES[current].subtitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-sm sm:text-base text-text-muted mt-3 font-medium tracking-wide"
          >
            {PROMO_SLIDES[current].subtitle}
          </motion.p>
        </div>

        {/* 3D Coverflow Cards */}
        <div className="relative w-full max-w-5xl mx-auto px-4" style={{ perspective: '1400px' }}>
          <div className="relative flex items-center justify-center" style={{ height: 'clamp(220px, 40vw, 420px)' }}>
            {PROMO_SLIDES.map((slide, idx) => {
              const pos = getPosition(idx);
              if (pos === 'hidden') return null;
              const animValues = cardPositions[pos];

              return (
                <motion.a
                  key={slide.id}
                  href={slide.href}
                  className="absolute rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl block cursor-pointer"
                  style={{
                    width: 'clamp(240px, 50vw, 520px)',
                    height: '100%',
                    transformStyle: 'preserve-3d',
                    zIndex: pos === 'center' ? 3 : 1,
                  }}
                  animate={animValues}
                  transition={{
                    duration: 0.6,
                    ease: [0.4, 0.0, 0.2, 1],
                  }}
                  whileHover={pos === 'center' ? { scale: 1.02 } : undefined}
                >
                  {/* Media: Video or Image */}
                  {slide.video ? (
                    <video
                      ref={(el) => {
                        if (!el) return;
                        if (pos === 'center') {
                          el.play().catch(() => {});
                        } else {
                          el.pause();
                          el.currentTime = 0;
                        }
                      }}
                      src={slide.video}
                      poster={slide.image}
                      muted
                      playsInline
                      onEnded={pos === 'center' ? next : undefined}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  )}
                  {/* Frosted glass overlay for side cards */}
                  {pos !== 'center' && (
                    <div className="absolute inset-0 bg-white/30 dark:bg-black/30 backdrop-blur-[2px]" />
                  )}
                  {/* Bottom gradient for center card */}
                  {pos === 'center' && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                  )}
                </motion.a>
              );
            })}
          </div>
        </div>

        {/* Navigation Arrows — minimal circular style */}
        <div className="flex items-center justify-center gap-4 mt-8 sm:mt-10">
          <button
            onClick={(e) => { e.preventDefault(); prev(); }}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all active:scale-90"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>

          {/* Dot Indicators */}
          <div className="flex items-center gap-2">
            {PROMO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-8 h-2.5 bg-indigo-500 shadow-lg shadow-indigo-500/30'
                    : 'w-2.5 h-2.5 hover:scale-125'
                }`}
                style={i !== current ? { backgroundColor: 'var(--text-muted)', opacity: 0.35 } : undefined}
              />
            ))}
          </div>

          <button
            onClick={(e) => { e.preventDefault(); next(); }}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all active:scale-90"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            aria-label="Next slide"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </section>
  );
};

/* ══════════════════════════════════════
   LANDING PAGE COMPONENT
   ══════════════════════════════════════ */
export const LandingPage = () => {
  const [showPromo, setShowPromo] = useState(true);

  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      {showPromo && <PromoBanner onDismiss={() => setShowPromo(false)} />}
      <PromoBannerCarousel />
      <HeroSection />
      <TrustBadges />
      <ProductShowcase />
      <DigitalProductsShowcase />
      <Footer />
      <ChatWidget />
      <Toaster position="top-center" richColors />
    </div>
  );
};



/* ──────────────────────────────────────
   Promo Banner (Dismissible)
   ────────────────────────────────────── */
const PromoBanner = ({ onDismiss }: { onDismiss: () => void }) => (
  <motion.div
    initial={{ y: -40, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: -40, opacity: 0 }}
    transition={{ duration: 0.4, ease: 'easeOut' }}
    className="fixed top-16 left-0 w-full z-40 text-white overflow-hidden"
  >
    {/* Shimmer background */}
    <div
      className="absolute inset-0"
      style={{
        background: 'linear-gradient(90deg, #f59e0b 0%, #f97316 25%, #ef4444 50%, #f97316 75%, #f59e0b 100%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 4s ease-in-out infinite',
      }}
    />
    {/* Subtle grain overlay */}
    <div className="absolute inset-0 bg-black/5" />

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-center gap-3 text-sm font-bold">
      <span className="relative flex items-center gap-1.5 shrink-0">
        <span className="w-2 h-2 bg-white rounded-full animate-pulse shadow-lg shadow-white/40" />
        <Sparkles size={14} className="animate-[float_2s_ease-in-out_infinite]" />
      </span>
      <span className="text-center drop-shadow-sm">
        Welcome! 🎉 <span className="hidden sm:inline">Student & bulk discounts available — </span>
        <a href="/tools" className="underline underline-offset-2 hover:no-underline font-extrabold">check our prices</a>
      </span>
      <button
        onClick={onDismiss}
        className="ml-auto shrink-0 p-1.5 rounded-full hover:bg-white/20 active:bg-white/30 transition-all active:scale-90 backdrop-blur-sm border border-white/10"
        aria-label="Dismiss promotion"
      >
        <X size={14} />
      </button>
    </div>
  </motion.div>
);

/* ──────────────────────────────────────
   Hero Section
   ────────────────────────────────────── */
const HeroSection = () => (
  <section className="relative pt-36 pb-20 sm:pt-44 sm:pb-28 px-4 sm:px-6">
    {/* Background Gradient Orbs */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-indigo-500/15 dark:bg-indigo-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-400/15 dark:bg-violet-500/10 rounded-full blur-[100px]" />
    </div>

    <div className="max-w-5xl mx-auto text-center relative">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8">
          <Sparkles size={14} />
          Smart Print Shop POS
        </motion.div>

        <motion.h1
          variants={fadeUp}
          custom={1}
          className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6"
        >
          Print Smarter.{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 dark:from-indigo-400 dark:via-indigo-500 dark:to-violet-500 bg-clip-text text-transparent">
            Price Instantly.
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          custom={2}
          className="text-base sm:text-lg md:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Your one-stop print shop for documents, photos, IDs, stickers, and more.
          Drop your PDF and get an instant price — no sign-in needed.
        </motion.p>

        <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#products"
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/25 active:scale-95 text-base"
          >
            Browse Products
            <ArrowRight size={18} />
          </a>
          <a
            href="/tools#estimator"
            className="w-full sm:w-auto px-8 py-4 bg-surface-hover dark:bg-white/5 hover:bg-border dark:hover:bg-white/10 text-text font-bold rounded-2xl flex items-center justify-center gap-3 transition-all border border-border active:scale-95 text-base"
          >
            Get a Price Estimate
            <Calculator size={18} />
          </a>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

/* ──────────────────────────────────────
   Trust Badges Strip
   ────────────────────────────────────── */
const TrustBadges = () => (
  <section className="py-6 sm:py-8 px-4 sm:px-6 border-y border-border/30">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        variants={stagger}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6"
      >
        {TRUST_BADGES.map((badge, i) => (
          <motion.div
            key={badge.title}
            variants={fadeUp}
            custom={i}
            className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl"
          >
            <div className="shrink-0 p-2.5 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <badge.icon size={20} />
            </div>
            <div>
              <p className="text-sm font-black text-text tracking-tight">{badge.title}</p>
              <p className="text-xs text-text-muted">{badge.desc}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);

/* ──────────────────────────────────────
   Product Showcase Grid
   ────────────────────────────────────── */
const ProductShowcase = () => {
  const products = useStore((s) => s.products);
  const sorted = [...products].sort((a, b) => a.sortOrder - b.sortOrder);

  if (sorted.length === 0) return null;

  return (
    <section id="products" className="py-20 sm:py-28 px-4 sm:px-6 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.p variants={fadeUp} custom={0} className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-3">
            Our Products
          </motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            Everything You Need to Print
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="text-text-muted text-sm sm:text-base max-w-lg mx-auto">
            Professional printing services at affordable prices. From documents to stickers, we&apos;ve got you covered.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={stagger}
          className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 md:gap-6"
        >
          {sorted.map((product, i) => (
            <motion.a
              key={product.id}
              href="#pricing"
              variants={fadeUp}
              custom={i}
              className="group relative rounded-[28px] bg-surface dark:bg-white/[0.03] border border-border/40 dark:border-white/5 hover:border-indigo-300 dark:hover:border-indigo-500/30 overflow-hidden transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1"
            >
              {/* Badge */}
              {product.badge && (
                <div className={`absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${product.badge === 'New' ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
                  {product.badge}
                </div>
              )}

              {/* Product Image */}
              <div className="relative h-28 sm:h-48 md:h-52 overflow-hidden bg-surface-hover dark:bg-white/[0.02]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Content */}
              <div className="p-3 sm:p-5 md:p-6">
                <div>
                  <h3 className="text-sm sm:text-lg font-black text-text tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1 sm:line-clamp-none">
                    {product.name}
                  </h3>
                  <p className="text-[10px] sm:text-sm text-text-muted mt-0.5 sm:mt-1 leading-relaxed line-clamp-1 sm:line-clamp-2">{product.desc}</p>
                </div>

                {/* Price */}
                <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-border/30 dark:border-white/5 flex items-baseline justify-between">
                  <div>
                    <span className="hidden sm:block text-xs text-text-muted font-medium">Starting at</span>
                    <p className="text-lg sm:text-2xl font-black text-text tracking-tighter">
                      {product.price}
                      <span className="text-[10px] sm:text-sm font-bold text-text-muted">{product.unit}</span>
                    </p>
                  </div>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center gap-1">
                    View pricing <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────
   Digital Products Showcase
   ────────────────────────────────────── */
const DigitalProductsShowcase = () => {
  const digitalProducts = useStore((s) => s.digitalProducts);
  const [activeCategory, setActiveCategory] = useState<DigitalCategory | 'All'>('All');
  const [selectedProduct, setSelectedProduct] = useState<DigitalProduct | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const { data: session } = useSession();

  const addProductToCart = (product: DigitalProduct) => {
    const numericPrice = Number(product.price.replace(/[^0-9.]/g, '')) || 0;
    const { addItem } = useStore.getState();
    addItem({
      id: `ebook-${product.id}-${Date.now()}`,
      name: `📘 ${product.title}`,
      pageCount: 1,
      category: 'eBook',
      pricePerPage: numericPrice,
      totalPrice: numericPrice,
      isCustom: true,
    });
  };

  const categories: { label: string; value: DigitalCategory | 'All' }[] = [
    { label: 'All', value: 'All' },
    { label: '🧒 Kids', value: 'For Kids' },
    { label: '📗 Elementary', value: 'Elementary' },
    { label: '📘 High School', value: 'High School' },
    { label: '📕 College', value: 'College' },
    { label: '👨‍👩‍👧 Parenting', value: 'Parenting' },
  ];

  const filtered = activeCategory === 'All'
    ? [...digitalProducts].sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 6)
    : digitalProducts.filter((p) => p.category === activeCategory).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section id="digital-products" className="py-20 sm:py-28 px-4 sm:px-6 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
          className="text-center mb-10"
        >
          <motion.p variants={fadeUp} custom={0} className="text-[10px] font-black text-violet-600 dark:text-violet-400 uppercase tracking-[0.3em] mb-3">
            Digital Library
          </motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            eBooks & Digital Products
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="text-text-muted text-sm sm:text-base max-w-lg mx-auto">
            Coloring books, classic stories, textbooks, and parenting guides — instant download.
          </motion.p>
        </motion.div>

        {/* Category Pills */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-10">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${activeCategory === cat.value
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                : 'bg-surface-hover dark:bg-white/5 border-border dark:border-white/10 text-text-muted hover:bg-border dark:hover:bg-white/10'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <motion.div
          key={activeCategory}
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 md:gap-6"
        >
          {filtered.map((product, i) => (
            <motion.button
              key={product.id}
              variants={fadeUp}
              custom={i}
              onClick={() => setSelectedProduct(product)}
              className="group relative rounded-[28px] bg-surface dark:bg-white/[0.03] border border-border/40 dark:border-white/5 hover:border-violet-300 dark:hover:border-violet-500/30 overflow-hidden transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1 text-left"
            >
              {product.badge && (
                <div className={`absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${BADGE_COLORS[product.badge] || 'bg-indigo-600'}`}>
                  {product.badge}
                </div>
              )}

              <div className="relative h-28 sm:h-48 md:h-52 overflow-hidden bg-surface-hover dark:bg-white/[0.02]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              <div className="p-3 sm:p-5 md:p-6">
                <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2 flex-wrap">
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-bold uppercase tracking-wider border ${CATEGORY_COLORS[product.category] || ''}`}>
                    {product.category}
                  </span>
                  <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20">
                    {product.type}
                  </span>
                </div>
                <h3 className="text-xs sm:text-base font-black text-text tracking-tight group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors leading-snug line-clamp-1 sm:line-clamp-2">
                  {product.title}
                </h3>
                <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-border/30 dark:border-white/5 flex items-center justify-between">
                  <span className="text-base sm:text-xl font-black text-text tracking-tighter">{product.price}</span>
                  <span className="text-xs text-violet-600 dark:text-violet-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center gap-1">
                    Details <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* View All Button */}
        <div className="text-center mt-10">
          <a
            href="/ebooks"
            className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-violet-600/25 active:scale-95 text-sm"
          >
            <BookOpen size={18} />
            Browse All {digitalProducts.length} Digital Products
            <ArrowRight size={16} />
          </a>
        </div>
      </div>

      {/* Inline Product Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedProduct(null); }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-full max-w-xl bg-surface dark:bg-[#1a1a2e] rounded-[32px] border border-border/50 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
            >
              <X size={18} />
            </button>

            <div className="relative h-56 sm:h-64 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selectedProduct.image} alt={selectedProduct.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              {selectedProduct.badge && (
                <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${BADGE_COLORS[selectedProduct.badge] || 'bg-indigo-600'}`}>
                  {selectedProduct.badge}
                </div>
              )}
              <div className="absolute bottom-4 left-4">
                <p className="text-3xl font-black text-white tracking-tighter drop-shadow-lg">{selectedProduct.price}</p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${CATEGORY_COLORS[selectedProduct.category] || ''}`}>
                  {selectedProduct.category}
                </span>
                <span className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20 flex items-center gap-1">
                  <Tag size={10} />
                  {selectedProduct.type} · {selectedProduct.size}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-text tracking-tight mb-3">{selectedProduct.title}</h2>
              <p className="text-sm text-text-muted leading-relaxed mb-6">{selectedProduct.description}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    if (!session) { setAuthOpen(true); return; }
                    addProductToCart(selectedProduct);
                    toast.success(`${selectedProduct.title} added to cart`);
                  }}
                  className="flex-1 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/25 active:scale-95 text-sm"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
                <a
                  href={session ? '/pos' : undefined}
                  onClick={(e) => {
                    if (!session) { e.preventDefault(); setAuthOpen(true); return; }
                    addProductToCart(selectedProduct);
                  }}
                  className="flex-1 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-emerald-600/25 active:scale-95 text-sm cursor-pointer"
                >
                  <Zap size={18} />
                  Buy Now
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </section>
  );
};

/* ──────────────────────────────────────
   Floating Chat Widget (Bottom-Right)
   ────────────────────────────────────── */
const ChatWidget = () => {
  const conversations = useStore((s) => s.conversations);
  const startConversation = useStore((s) => s.startConversation);
  const sendMessage = useStore((s) => s.sendMessage);
  const markConversationRead = useStore((s) => s.markConversationRead);
  const isBotTyping = useStore((s) => s.isBotTyping);

  const [isOpen, setIsOpen] = useState(false);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [text, setText] = useState('');
  const [mounted, setMounted] = useState(false);
  const chatEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  // Restore active conversation from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem('jcx-chat-conv-id');
    if (saved) setActiveConvId(saved);
  }, []);

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const unreadCount = activeConv?.unreadByCustomer || 0;

  // Mark messages as read when panel is open
  useEffect(() => {
    if (isOpen && activeConv && activeConv.unreadByCustomer > 0) {
      markConversationRead(activeConv.id, 'customer');
    }
  }, [isOpen, activeConv, markConversationRead]);

  // Auto-scroll to bottom
  const isTyping = activeConvId ? isBotTyping[activeConvId] : false;
  useEffect(() => {
    if (isOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, activeConv?.messages.length, isTyping]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    const convId = startConversation(name.trim(), contact.trim(), text.trim());
    setActiveConvId(convId);
    sessionStorage.setItem('jcx-chat-conv-id', convId);
    setText('');
    toast.success('Message sent!');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeConvId) return;
    sendMessage(activeConvId, 'customer', text.trim());
    setText('');
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    sessionStorage.removeItem('jcx-chat-conv-id');
    setName('');
    setContact('');
    setText('');
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  if (!mounted) return null;

  return (
    <>
      {/* ── Floating Chat Bubble ── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 group"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {/* Pulse ring */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-indigo-500/30 animate-ping" />
        )}
        <span className={`relative w-[60px] h-[60px] rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${isOpen
          ? 'bg-gray-700 dark:bg-gray-600 shadow-gray-700/25 rotate-90'
          : 'bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-indigo-600/40 group-hover:shadow-indigo-600/60 group-hover:scale-105'
          }`}>
          {isOpen ? (
            <X size={22} className="text-white" />
          ) : (
            <MessageSquare size={22} className="text-white" />
          )}
        </span>
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] flex items-center justify-center px-1.5 bg-red-500 text-white text-[11px] font-black rounded-full shadow-lg shadow-red-500/40 animate-bounce z-10">
            {unreadCount}
          </span>
        )}
      </button>

      {/* ── Chat Panel ── */}
      <div
        className={`fixed bottom-[100px] right-6 z-50 w-[370px] max-w-[calc(100vw-2rem)] origin-bottom-right transition-all duration-300 ease-out ${isOpen
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
          }`}
      >
        <div className="bg-surface dark:bg-[#1a1a2e] rounded-[20px] border border-border/50 dark:border-white/10 shadow-2xl shadow-black/10 dark:shadow-black/40 overflow-hidden flex flex-col" style={{ maxHeight: 'min(520px, 70vh)' }}>

          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 dark:from-indigo-700 dark:to-indigo-800 text-white flex items-center gap-3 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/printLogo.png" alt="Logo" className="w-10 h-10 rounded-xl bg-white/20 p-1.5 object-contain" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">Joshclxx Digital Solution</p>
              <p className="text-[10px] text-white/70 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse" />
                We typically reply instantly
              </p>
            </div>
            {activeConv && (
              <button
                onClick={handleNewChat}
                className="text-[10px] text-white/60 hover:text-white font-bold transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/10"
              >
                New
              </button>
            )}
          </div>

          {!activeConv ? (
            /* ── Welcome + Start Chat ── */
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-5 pb-2">
                <div className="bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-500/20">
                  <p className="text-sm font-bold text-text mb-1">👋 Hi there!</p>
                  <p className="text-xs text-text-muted leading-relaxed">
                    Need help with printing, bulk orders, or special requests? Send us a message!
                  </p>
                </div>
              </div>
              <form onSubmit={handleStartChat} className="px-5 pb-5 space-y-2.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name *"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 text-text text-sm placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone or email (optional)"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 text-text text-sm placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
                <textarea
                  required
                  rows={2}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type your message..."
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 text-text text-sm placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all resize-none"
                />
                <button
                  type="submit"
                  disabled={!name.trim() || !text.trim()}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
                >
                  <Send size={15} />
                  Start Chat
                </button>
              </form>
            </div>
          ) : (
            /* ── Chat Thread ── */
            <>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2 bg-gray-50 dark:bg-black/10" style={{ minHeight: '240px' }}>
                {activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-3.5 py-2 text-[13px] leading-relaxed ${msg.sender === 'customer'
                        ? 'bg-indigo-600 text-white rounded-2xl rounded-br-sm shadow-sm'
                        : 'bg-gray-100 dark:bg-white/[0.12] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-2xl rounded-bl-sm shadow-sm'
                        }`}
                    >
                      <p>{msg.text}</p>
                      <p className={`text-[9px] mt-0.5 ${msg.sender === 'customer' ? 'text-white/50' : 'text-gray-500 dark:text-white/50'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
                {/* Typing indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 dark:bg-white/[0.12] border border-gray-200 dark:border-white/15 rounded-2xl rounded-bl-sm shadow-sm px-4 py-2.5 flex items-center gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="w-[6px] h-[6px] rounded-full bg-gray-400 dark:bg-white/50"
                          style={{
                            animation: 'typing-bounce 1.2s ease-in-out infinite',
                            animationDelay: `${i * 0.2}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-3 border-t border-border/20 dark:border-white/5 flex gap-2 shrink-0">
                <input
                  ref={inputRef}
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 text-text text-sm placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white rounded-xl transition-all active:scale-95 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
};


/* ──────────────────────────────────────
   Footer
   ────────────────────────────────────── */
const Footer = () => (
  <footer className="border-t border-border/20 dark:border-white/5 py-10 px-4 sm:px-6">
    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-7 h-7 object-contain rounded-lg" />
        <span className="font-black text-sm text-text tracking-tight">Joshclxx Digital Solution</span>
        <span className="text-[10px] text-text-muted font-medium">© {new Date().getFullYear()}</span>
      </div>
      <div className="flex items-center gap-6">
        <a href="#products" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Products</a>
        <a href="/ebooks" className="text-xs text-text-muted hover:text-text transition-colors font-medium">eBooks</a>
        <a href="/tools" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Pricing</a>
        <a href="/tools#estimator" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Estimator</a>
      </div>
    </div>
  </footer>
);
