'use client';

import React from 'react';
import { Transaction } from '@/store/useStore';
import { X, Printer, Calendar, Clock, Hash, ShoppingBag } from 'lucide-react';

interface ReceiptProps {
  transaction: Transaction;
  onClose: () => void;
}

export const Receipt = ({ transaction, onClose }: ReceiptProps) => {
  const date = new Date(transaction.timestamp);
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-surface w-full max-w-md rounded-[24px] sm:rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[95vh] md:max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-border flex items-center justify-between bg-surface sticky top-0 z-10">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-7 h-7 sm:w-8 sm:h-8 object-contain rounded-lg" />
            <h2 className="font-bold text-text text-sm sm:text-base">Transaction Receipt</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 sm:p-2 hover:bg-surface-hover rounded-lg sm:rounded-xl text-text-muted hover:text-text transition-all"
          >
            <X size={18} className="sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-bg print:bg-white custom-scrollbar">
          <div className="bg-surface p-5 sm:p-8 rounded-2xl border border-border shadow-sm relative overflow-hidden print:border-none print:shadow-none print:p-0">
            {/* Decorative Receipt Edge */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
            
            {/* Business Info */}
            <div className="text-center mb-6 sm:mb-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-14 h-14 sm:w-16 sm:h-16 object-contain mx-auto mb-2" />
              <h3 className="text-xl sm:text-2xl font-black text-text tracking-tighter">Joshclxx Digital Solution</h3>
              <p className="text-[8px] sm:text-[10px] text-text-muted font-bold uppercase tracking-[0.2em] mt-1">Local-First POS Terminal</p>
            </div>

            {/* Transaction Info */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8 text-[11px] sm:text-sm border-y border-border py-4 sm:py-6 border-dashed">
              <div className="space-y-0.5 sm:space-y-1">
                <div className="flex items-center gap-1.5 sm:gap-2 text-text-muted font-medium">
                  <Hash size={10} className="sm:w-3 sm:h-3" />
                  <span>ID</span>
                </div>
                <p className="font-bold text-text truncate">{transaction.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="space-y-0.5 sm:space-y-1 text-right">
                <div className="flex items-center gap-1.5 sm:gap-2 text-text-muted font-medium justify-end">
                  <Calendar size={10} className="sm:w-3 sm:h-3" />
                  <span>Date</span>
                </div>
                <p className="font-bold text-text">{date.toLocaleDateString()}</p>
              </div>
              <div className="space-y-0.5 sm:space-y-1">
                <div className="flex items-center gap-1.5 sm:gap-2 text-text-muted font-medium">
                  <Clock size={10} className="sm:w-3 sm:h-3" />
                  <span>Time</span>
                </div>
                <p className="font-bold text-text">
                  {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="space-y-0.5 sm:space-y-1 text-right">
                <div className="flex items-center gap-1.5 sm:gap-2 text-text-muted font-medium justify-end">
                  <ShoppingBag size={10} className="sm:w-3 sm:h-3" />
                  <span>Items</span>
                </div>
                <p className="font-bold text-text">{transaction.items.length}</p>
              </div>
            </div>

            {/* Items Table */}
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              <div className="flex justify-between text-[9px] sm:text-[10px] font-black text-text-muted uppercase tracking-widest px-1 sm:px-2">
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div className="space-y-3">
                {transaction.items.map((item) => (
                  <div key={item.id} className="flex flex-col gap-1 px-1 sm:px-2">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <p className="font-bold text-text text-xs sm:text-sm truncate">{item.name}</p>
                          {item.discountLabel && (
                            <span className="text-[6px] sm:text-[7px] font-black text-orange-500 dark:text-orange-400 uppercase tracking-tighter bg-orange-50 dark:bg-orange-500/10 px-1 rounded border border-orange-100 dark:border-orange-500/20">
                              {item.discountLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] sm:text-[10px] text-text-muted font-medium">
                          {item.pageCount} pgs × ₱{item.pricePerPage.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        {item.originalPrice && item.originalPrice > item.totalPrice && (
                          <p className="text-[8px] sm:text-[9px] text-text-muted/50 line-through font-bold">
                            ₱{item.originalPrice.toFixed(2)}
                          </p>
                        )}
                        <p className="font-bold text-text text-xs sm:text-sm">₱{item.totalPrice.toFixed(2)}</p>
                        {item.originalPrice && item.originalPrice > item.totalPrice && (
                          <p className="text-[7px] sm:text-[8px] font-bold text-emerald-600 dark:text-emerald-400">
                            Save ₱{(item.originalPrice - item.totalPrice).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="border-t-2 border-text border-dashed pt-4 sm:pt-6 mt-4 sm:mt-6 space-y-2 sm:space-y-3 px-1 sm:px-2">
              <div className="flex justify-between items-center">
                <span className="text-text-muted font-bold text-[10px] sm:text-xs uppercase tracking-widest">Subtotal</span>
                <span className="font-bold text-text text-sm sm:text-base tracking-tight">
                  ₱{transaction.items.reduce((sum, item) => sum + (item.originalPrice ?? item.totalPrice), 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </span>
              </div>
              
              {transaction.items.some(item => (item.originalPrice ?? 0) > item.totalPrice) && (
                <div className="flex justify-between items-center text-orange-600 dark:text-orange-400">
                  <span className="font-bold text-[10px] sm:text-xs uppercase tracking-widest">Total Savings</span>
                  <span className="font-bold text-sm sm:text-base tracking-tight">
                    - ₱{transaction.items.reduce((sum, item) => sum + ((item.originalPrice ?? item.totalPrice) - item.totalPrice), 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between items-center pt-2">
                <span className="text-text font-black text-xs sm:text-sm uppercase tracking-widest">Grand Total</span>
                <span className="text-xl sm:text-2xl font-black text-primary tracking-tighter">
                  ₱{transaction.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 sm:mt-12 text-center">
              <div className="inline-block p-3 sm:p-4 border-2 border-text font-black uppercase tracking-widest text-[10px] sm:text-xs mb-3 sm:mb-4 leading-none text-text">
                Paid in Full
              </div>
              <p className="text-[9px] sm:text-[10px] text-text-muted font-medium italic">Thank you for your business!</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 sm:p-6 border-t border-border bg-surface sticky bottom-0 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 sm:py-4 px-4 sm:px-6 bg-surface-hover hover:bg-border text-text font-bold rounded-xl sm:rounded-2xl transition-all active:scale-95 text-xs sm:text-base"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-3 sm:py-4 px-4 sm:px-6 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary-glow active:scale-95 text-xs sm:text-base"
          >
            <Printer size={16} className="sm:w-[18px] sm:h-[18px]" />
            Print Receipt
          </button>
        </div>
      </div>
      
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-content, #receipt-content * {
            visibility: visible;
          }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
