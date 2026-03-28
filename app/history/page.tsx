'use client';

import React, { useState, useEffect } from 'react';
import { TransactionHistory } from '@/components/TransactionHistory';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from 'sonner';

export default function HistoryPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <AuthGuard>
      <main className="min-h-screen bg-bg text-text">
        <Toaster position="top-right" richColors />
        {/* Header */}
        <header className="bg-surface border-b border-border sticky top-0 z-40 backdrop-blur-md bg-surface/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
            <Link href="/pos" className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity">
              <Image src="/printLogo.png" alt="Joshclxx Digital Solution Logo" width={32} height={32} className="w-7 h-7 md:w-8 md:h-8 object-contain rounded-lg" />
              <div>
                <h1 className="font-bold text-base md:text-xl tracking-tight leading-none">Joshclxx Digital Solution</h1>
                <p className="text-[8px] md:text-[10px] text-text-muted font-medium uppercase tracking-[0.2em] mt-0.5">Local-First POS</p>
              </div>
            </Link>
            <div className="flex items-center gap-2 md:gap-3">
              <ThemeToggle />
              <Link 
                href="/pos" 
                className="flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-surface-hover hover:bg-border text-text rounded-lg md:rounded-xl text-xs md:text-sm font-semibold transition-all shadow-sm active:scale-95"
              >
                <ArrowLeft size={14} className="md:w-4 md:h-4" />
                <span className="hidden xs:inline">Back</span>
                <span className="hidden sm:inline">to POS</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 md:py-12">
          <div className="mb-4 sm:mb-6 md:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">Transaction History</h2>
            <p className="text-xs sm:text-sm md:text-base text-text-muted mt-1 md:mt-2">View and manage all completed sales from this terminal.</p>
          </div>
          
          <div className="bg-surface p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-[24px] md:rounded-2xl border border-border shadow-sm overflow-hidden">
            <TransactionHistory />
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}
