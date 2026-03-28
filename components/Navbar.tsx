'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Calculator, Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const NAV_LINKS = [
  { href: '/', label: 'Home', match: (p: string) => p === '/' },
  { href: '/#products', label: 'Printing', match: (p: string) => p === '/' },
  { href: '/ebooks', label: 'eBooks', match: (p: string) => p === '/ebooks' },
  { href: '/tools', label: 'Pricing', match: (p: string) => p === '/tools' },
];

export const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 border-b" style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 60%, transparent)', backdropFilter: 'blur(20px) saturate(1.8)', WebkitBackdropFilter: 'blur(20px) saturate(1.8)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-8 h-8 object-contain rounded-lg" />
          <span className="font-black text-lg tracking-tight hidden sm:inline" style={{ color: 'var(--text)' }}>Joshclxx Digital Solution</span>
          <span className="font-black text-base tracking-tight sm:hidden" style={{ color: 'var(--text)' }}>Joshclxx</span>
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden sm:flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = link.match(pathname);
            return (
              <a
                key={link.label}
                href={link.href}
                className={`relative flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  isActive ? 'font-bold' : 'hover:opacity-80'
                }`}
                style={{
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  backgroundColor: isActive ? 'color-mix(in srgb, var(--primary) 10%, transparent)' : 'transparent',
                }}
              >
                {link.label}
              </a>
            );
          })}

          <ThemeToggle />

          <a
            href="/tools"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
          >
            <Calculator size={14} />
            Try Calculator
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl transition-all active:scale-90"
            style={{ color: 'var(--text)', backgroundColor: 'var(--surface-hover)' }}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileOpen && (
        <div
          className="sm:hidden border-t animate-in slide-in-from-top-2 duration-200"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="px-4 py-3 space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = link.match(pathname);
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--text)',
                    backgroundColor: isActive ? 'color-mix(in srgb, var(--primary) 8%, transparent)' : 'transparent',
                  }}
                >
                  {link.label}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  )}
                </a>
              );
            })}

            {/* CTA Button */}
            <a
              href="/tools"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-3 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
            >
              <Calculator size={14} />
              Try Calculator
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};
