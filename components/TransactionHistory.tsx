'use client';

import React, { useEffect, useState } from 'react';
import { useStore, Transaction } from '@/store/useStore';
import { History, Clock, ChevronRight } from 'lucide-react';
import { Receipt } from './Receipt';

export const TransactionHistory = () => {
  const history = useStore((state) => state.history);
  const [mounted, setMounted] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="mt-4 sm:mt-6 md:mt-8">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <div className="p-1.5 sm:p-2 bg-surface-hover text-text-muted rounded-lg">
          <History size={18} className="sm:w-5 sm:h-5" />
        </div>
        <h2 className="font-semibold text-text text-sm sm:text-base">Recent Transactions</h2>
      </div>

      <div className="space-y-2 sm:space-y-3">
        {history.length === 0 ? (
          <div className="p-6 sm:p-8 rounded-xl border border-dashed border-border text-center text-text-muted text-xs sm:text-sm">
            No transactions yet
          </div>
        ) : (
          history.map((tx) => (
            <div
              key={tx.id}
              onClick={() => setSelectedTx(tx)}
              className="flex items-center justify-between p-3 sm:p-4 rounded-xl border border-border bg-surface hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group active:scale-[0.99]"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex flex-col">
                  <span className="font-bold text-text text-base sm:text-lg group-hover:text-primary transition-colors">
                    ₱{tx.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-text-muted mt-0.5">
                    <Clock size={10} className="sm:w-3 sm:h-3" />
                    <span>
                      {new Date(tx.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>•</span>
                    <span>{tx.items.length} items</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-text-muted/40 group-hover:text-primary transition-colors">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-60 sm:opacity-0 group-hover:opacity-100 transition-all sm:transform sm:translate-x-2 sm:group-hover:translate-x-0">View</span>
                <ChevronRight size={14} className="sm:w-4 sm:h-4" />
              </div>
            </div>
          ))
        )}
      </div>

      {selectedTx && (
        <Receipt 
          transaction={selectedTx} 
          onClose={() => setSelectedTx(null)} 
        />
      )}
    </div>
  );
};
