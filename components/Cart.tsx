'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export const Cart = () => {
  const { cart, removeItem, finalizeSale, clearCart } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleFinalize = () => {
    if (cart.length === 0) return;
    finalizeSale();
    toast.success('Sale finalized successfully!');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter') {
        handleFinalize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  if (!mounted) return null;

  return (
    <>
      {/* Desktop/Default Cart View */}
      <div className="flex flex-col h-full bg-surface rounded-2xl sm:rounded-[24px] md:rounded-3xl border border-border shadow-xl overflow-hidden lg:sticky lg:top-8">
        <div className="p-4 md:p-6 border-b border-border flex items-center justify-between bg-surface">
          <div className="flex items-center gap-2">
            <div className="p-1.5 md:p-2 bg-primary/10 text-primary rounded-lg md:rounded-xl">
              <ShoppingCart size={18} className="md:w-5 md:h-5" />
            </div>
            <h2 className="font-bold text-text text-sm md:text-base">Current Order</h2>
          </div>
          <button
            onClick={clearCart}
            className="text-[10px] md:text-xs font-bold text-text-muted hover:text-red-500 transition-colors uppercase tracking-wider"
          >
            Clear All
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 sm:p-3 md:p-4 space-y-2 md:space-y-3 min-h-[120px] sm:min-h-[150px] lg:min-h-[400px] max-h-[35vh] sm:max-h-[40vh] lg:max-h-[60vh] bg-surface-hover/30 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-text-muted/40 gap-3 md:gap-4 py-10 md:py-20">
              <div className="p-4 md:p-6 rounded-full bg-surface border border-border shadow-sm">
                <ShoppingCart className="w-8 h-8 md:w-12 md:h-12" strokeWidth={1.5} />
              </div>
              <p className="text-xs md:text-sm font-medium text-text-muted">Your cart is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="group p-3 md:p-4 rounded-xl md:rounded-2xl bg-surface border border-border hover:border-primary/30 hover:shadow-md transition-all animate-in slide-in-from-right-2 duration-300"
              >
                <div className="flex items-start justify-between gap-3 md:gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-text text-sm truncate">{item.name}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="px-1.5 py-0.5 bg-primary/10 rounded text-[8px] md:text-[9px] font-black text-primary uppercase tracking-tighter">
                        {item.category}
                      </span>
                      <span className="text-[9px] md:text-[10px] font-medium text-text-muted">
                        {item.pageCount} pgs × ₱{item.pricePerPage.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex flex-col items-end">
                      {item.discountLabel && (
                        <span className="text-[7px] md:text-[8px] font-black text-orange-500 uppercase tracking-tighter mb-0.5">
                          {item.discountLabel}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 md:gap-2">
                        {item.originalPrice && item.originalPrice > item.totalPrice && (
                          <span className="text-[9px] md:text-[10px] text-text-muted/50 line-through font-bold">
                            ₱{item.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <p className="font-bold text-text text-sm md:text-base">₱{item.totalPrice.toFixed(2)}</p>
                      </div>
                      {item.originalPrice && item.originalPrice > item.totalPrice && (
                        <span className="text-[8px] md:text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          You save ₱{(item.originalPrice - item.totalPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-text-muted/40 hover:text-red-500 transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100 mt-1"
                    >
                      <Trash2 size={14} className="md:w-4 md:h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 md:p-6 bg-surface border-t border-border shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.05)]">
          <div className="space-y-1.5 md:space-y-2 mb-4 md:mb-6">
            {cart.some(item => (item.originalPrice ?? 0) > item.totalPrice) && (
              <div className="flex items-center justify-between text-orange-600 dark:text-orange-400 font-bold text-[10px] md:text-xs uppercase tracking-wider bg-orange-50 dark:bg-orange-500/10 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg md:rounded-xl border border-orange-100 dark:border-orange-500/20 animate-in fade-in slide-in-from-bottom-1">
                <span>Total Savings</span>
                <span>
                  - ₱{cart.reduce((sum, item) => sum + ((item.originalPrice ?? item.totalPrice) - item.totalPrice), 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-text-muted font-bold text-[10px] md:text-xs uppercase tracking-widest">Grand Total</span>
              <span className="text-2xl md:text-3xl font-black text-text tracking-tighter">
                ₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <button
            onClick={handleFinalize}
            disabled={cart.length === 0}
            className="w-full py-3 md:py-4 px-4 md:px-6 bg-primary hover:bg-primary-hover disabled:bg-surface-hover disabled:text-text-muted text-white font-bold rounded-xl md:rounded-2xl flex items-center justify-center gap-2 md:gap-3 transition-all shadow-lg shadow-primary-glow active:scale-[0.98]"
          >
            <span className="text-base md:text-lg">Finalize Sale</span>
            <ArrowRight size={18} className="md:w-5 md:h-5" />
            <kbd className="hidden md:inline-flex ml-2 text-[10px] bg-white/20 px-2 py-1 rounded-lg border border-white/20 font-bold">
              Ctrl + Enter
            </kbd>
          </button>
        </div>
      </div>

      {/* Floating Mobile Summary Bar */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 p-4 bg-surface/80 backdrop-blur-xl border-t border-border shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none">Total Order</span>
              </div>
              <p className="text-xl font-black text-text tracking-tighter">
                ₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <button
              onClick={handleFinalize}
              className="px-6 py-3.5 bg-primary text-white font-bold rounded-2xl flex items-center gap-2 shadow-lg shadow-primary-glow active:scale-95 transition-all text-sm uppercase tracking-widest"
            >
              Pay Now
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
