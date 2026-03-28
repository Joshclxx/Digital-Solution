'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, ArrowRight, Sparkles, ShoppingCart, Zap,
  FileText, X, Filter, ExternalLink, Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';
import type { DigitalCategory, DigitalProduct } from '@/store/useStore';
import { useSession } from 'next-auth/react';
import { AuthModal } from '@/components/AuthModal';

/* ──────────────────────────────────────
   Animation Variants
   ────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.06 } },
};

/* ──────────────────────────────────────
   Category Config
   ────────────────────────────────────── */
const CATEGORIES: { label: string; value: DigitalCategory | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: '🧒 For Kids', value: 'For Kids' },
  { label: '📗 Elementary', value: 'Elementary' },
  { label: '📘 High School', value: 'High School' },
  { label: '📕 College', value: 'College' },
  { label: '👨‍👩‍👧 Parenting', value: 'Parenting' },
];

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

/* ══════════════════════════════════════
   DIGITAL STORE PAGE
   ══════════════════════════════════════ */
export const DigitalStorePage = () => {
  const [selectedCategory, setSelectedCategory] = useState<DigitalCategory | 'All'>('All');
  const [selectedProduct, setSelectedProduct] = useState<DigitalProduct | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      <HeroBanner />
      <CategoryFilter
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />
      <ProductGrid
        category={selectedCategory}
        onProductClick={setSelectedProduct}
      />
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </AnimatePresence>
      <StoreFooter />
    </div>
  );
};



/* ──────────────────────────────────────
   Hero Banner
   ────────────────────────────────────── */
const HeroBanner = () => {
  const digitalProducts = useStore((s) => s.digitalProducts);

  return (
    <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-20 px-4 sm:px-6">
      {/* Background Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-1/3 w-[500px] h-[500px] bg-violet-500/15 dark:bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-400/15 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute top-40 right-1/3 w-[300px] h-[300px] bg-pink-400/10 dark:bg-pink-500/5 rounded-full blur-[80px]" />
      </div>

      <div className="max-w-5xl mx-auto text-center relative">
        <motion.div initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-widest mb-8">
            <BookOpen size={14} />
            Digital Library
          </motion.div>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6"
          >
            Digital Products{' '}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-pink-600 dark:from-violet-400 dark:via-indigo-400 dark:to-pink-400 bg-clip-text text-transparent">
              & eBooks
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="text-base sm:text-lg md:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Browse our collection of {digitalProducts.length}+ digital products — coloring books, classic stories,
            textbooks, and parenting guides. Instant download.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="flex flex-wrap items-center justify-center gap-6 text-sm">
            {[
              { value: `${digitalProducts.length}+`, label: 'Digital Products' },
              { value: '5', label: 'Categories' },
              { value: '₱39', label: 'Starting Price' },
              { value: '⚡', label: 'Instant Download' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-2">
                <span className="font-black text-indigo-600 dark:text-indigo-400">{stat.value}</span>
                <span className="text-text-muted font-medium">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────
   Category Filter Bar
   ────────────────────────────────────── */
const CategoryFilter = ({
  selected,
  onSelect,
}: {
  selected: DigitalCategory | 'All';
  onSelect: (cat: DigitalCategory | 'All') => void;
}) => {
  const digitalProducts = useStore((s) => s.digitalProducts);

  const getCategoryCount = (cat: DigitalCategory | 'All') => {
    if (cat === 'All') return digitalProducts.length;
    return digitalProducts.filter((p) => p.category === cat).length;
  };

  return (
    <section className="sticky top-16 z-40 py-4 px-4 sm:px-6 bg-bg/80 backdrop-blur-xl border-b border-border/30">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          <Filter size={16} className="text-text-muted shrink-0" />
          {CATEGORIES.map((cat) => {
            const count = getCategoryCount(cat.value);
            const isActive = selected === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => onSelect(cat.value)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                    : 'bg-surface-hover dark:bg-white/5 border-border dark:border-white/10 text-text-muted hover:bg-border dark:hover:bg-white/10 hover:text-text'
                }`}
              >
                {cat.label}
                <span className={`ml-1.5 text-xs ${isActive ? 'text-white/70' : 'text-text-muted/60'}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────
   Product Grid
   ────────────────────────────────────── */
const ProductGrid = ({
  category,
  onProductClick,
}: {
  category: DigitalCategory | 'All';
  onProductClick: (product: DigitalProduct) => void;
}) => {
  const digitalProducts = useStore((s) => s.digitalProducts);

  const filtered =
    category === 'All'
      ? [...digitalProducts].sort((a, b) => a.sortOrder - b.sortOrder)
      : digitalProducts
          .filter((p) => p.category === category)
          .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="mx-auto text-text-muted/30 mb-4" />
            <p className="text-lg font-bold text-text-muted">No products in this category yet.</p>
          </div>
        ) : (
          <motion.div
            key={category}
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
                onClick={() => onProductClick(product)}
                className="group relative rounded-[28px] bg-surface dark:bg-white/[0.03] border border-border/40 dark:border-white/5 hover:border-indigo-300 dark:hover:border-indigo-500/30 overflow-hidden transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 text-left"
              >
                {/* Badge */}
                {product.badge && (
                  <div className={`absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${BADGE_COLORS[product.badge] || 'bg-indigo-600'}`}>
                    {product.badge}
                  </div>
                )}

                {/* Cover Image */}
                <div className="relative h-28 sm:h-52 md:h-56 overflow-hidden bg-surface-hover dark:bg-white/[0.02]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/20 transition-colors duration-300 flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 px-4 py-2 bg-white/90 dark:bg-slate-900/90 text-text rounded-full text-sm font-bold flex items-center gap-2 shadow-xl">
                      <Sparkles size={14} /> View Details
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-3 sm:p-5 md:p-6">
                  {/* Category + Type Tags */}
                  <div className="flex items-center gap-1 sm:gap-2 mb-1.5 sm:mb-3 flex-wrap">
                    <span className={`px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-wider border ${CATEGORY_COLORS[product.category] || ''}`}>
                      {product.category}
                    </span>
                    <span className="hidden sm:inline px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20">
                      {product.type} · {product.size}
                    </span>
                  </div>

                  <h3 className="text-xs sm:text-base font-black text-text tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug line-clamp-1 sm:line-clamp-2">
                    {product.title}
                  </h3>
                  <p className="hidden sm:block text-xs text-text-muted mt-1.5 leading-relaxed line-clamp-2">
                    {product.description}
                  </p>

                  {/* Price */}
                  <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-border/30 dark:border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-base sm:text-2xl font-black text-text tracking-tighter">
                        {product.price}
                      </span>
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center gap-1">
                      Details <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

/* ──────────────────────────────────────
   Product Detail Modal
   ────────────────────────────────────── */
const ProductModal = ({
  product,
  onClose,
}: {
  product: DigitalProduct;
  onClose: () => void;
}) => {
  const [authOpen, setAuthOpen] = useState(false);
  const { data: session } = useSession();

  const addProductToCart = () => {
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

  return (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative w-full max-w-lg bg-bg rounded-[28px] border border-border dark:border-white/10 shadow-2xl overflow-hidden"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
      >
        <X size={18} />
      </button>

      <div className="relative h-56 sm:h-64 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        {product.badge && (
          <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${BADGE_COLORS[product.badge] || 'bg-indigo-600'}`}>
            {product.badge}
          </div>
        )}
        <div className="absolute bottom-4 left-4">
          <p className="text-3xl font-black text-white tracking-tighter drop-shadow-lg">{product.price}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${CATEGORY_COLORS[product.category] || ''}`}>
            {product.category}
          </span>
          <span className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20 flex items-center gap-1">
            <FileText size={10} />
            {product.type}
          </span>
          <span className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20 flex items-center gap-1">
            <Tag size={10} />
            {product.size}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-text tracking-tight mb-3">{product.title}</h2>
        <p className="text-sm text-text-muted leading-relaxed mb-6">{product.description}</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              if (!session) { setAuthOpen(true); return; }
              addProductToCart();
              toast.success(`${product.title} added to cart`);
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
              addProductToCart();
            }}
            className="flex-1 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-emerald-600/25 active:scale-95 text-sm cursor-pointer"
          >
            <Zap size={18} />
            Buy Now
          </a>
          <a
            href={`https://drive.google.com/file/d/${product.fileId}/view`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-4 bg-surface-hover dark:bg-white/5 hover:bg-border dark:hover:bg-white/10 text-text font-bold rounded-2xl flex items-center justify-center gap-3 transition-all border border-border dark:border-white/10 active:scale-95 text-sm"
          >
            <ExternalLink size={16} />
            Preview in Drive
          </a>
        </div>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </motion.div>
  </motion.div>
  );
};


/* ──────────────────────────────────────
   Store Footer
   ────────────────────────────────────── */
const StoreFooter = () => (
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
        <a href="/#products" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Print Services</a>
        <a href="/tools" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Pricing</a>
        <a href="/tools#estimator" className="text-xs text-text-muted hover:text-text transition-colors font-medium">Estimator</a>
      </div>
    </div>
  </footer>
);
