'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Calculator, Menu, X, ShoppingCart, Trash2, ArrowRight, LogIn, LogOut } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useStore } from '@/store/useStore';
import { useSession, signOut } from 'next-auth/react';
import { AuthModal } from '@/components/AuthModal';

const NAV_LINKS = [
  { href: '/', label: 'Home', match: (p: string) => p === '/' },
  { href: '/#products', label: 'Printing', match: () => false },
  { href: '/ebooks', label: 'eBooks', match: (p: string) => p === '/ebooks' },
];

const HIDDEN_PATHS = ['/pos', '/admin', '/login', '/history'];

export const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { data: session } = useSession();
  const cart = useStore((s) => s.cart);
  const removeItem = useStore((s) => s.removeItem);
  const cartRef = useRef<HTMLDivElement>(null);

  // Hydration safety — only show cart count after client mount
  useEffect(() => setMounted(true), []);

  const cartCount = mounted ? cart.length : 0;
  const cartTotal = mounted ? cart.reduce((sum, item) => sum + item.totalPrice, 0) : 0;

  // Close cart flyout when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setCartOpen(false);
      }
    };
    if (cartOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [cartOpen]);

  if (HIDDEN_PATHS.some((p) => pathname.startsWith(p))) return null;

  return (
    <>
      <nav className="fixed top-0 w-full z-50 border-b" style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 60%, transparent)', backdropFilter: 'blur(20px) saturate(1.8)', WebkitBackdropFilter: 'blur(20px) saturate(1.8)', borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/printLogo.png" alt="Joshclxx Digital Solution Logo" className="w-8 h-8 object-contain rounded-lg" />
            <span className="font-black text-lg tracking-tight hidden sm:inline" style={{ color: 'var(--text)' }}>Joshclxx Digital Solution</span>
            <span className="font-black text-base tracking-tight sm:hidden" style={{ color: 'var(--text)' }}>Joshclxx</span>
          </a>

          {/* Desktop Nav */}
          <div className="hidden sm:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = link.match(pathname);
              return (
                <a
                  key={link.label}
                  href={link.href}
                  className={`group px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${isActive ? 'font-bold' : ''}`}
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                    backgroundColor: isActive ? 'color-mix(in srgb, var(--primary) 10%, transparent)' : undefined,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'var(--surface-hover)';
                      e.currentTarget.style.color = 'var(--text)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }
                  }}
                >
                  {link.label}
                </a>
              );
            })}

            {/* Separator */}
            <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--border)' }} />

            {/* Cart */}
            <div ref={cartRef} className="relative">
              <button
                onClick={() => setCartOpen(!cartOpen)}
                className="relative p-2 rounded-lg transition-all hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
                title="Cart"
              >
                <ShoppingCart size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-indigo-600 text-white text-[10px] font-black rounded-full shadow-lg shadow-indigo-600/30 animate-in zoom-in duration-200">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Cart Flyout */}
              {cartOpen && mounted && (
                <div
                  className="absolute right-0 top-full mt-3 w-80 sm:w-96 rounded-2xl border shadow-2xl overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                    <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Cart ({cartCount})</h3>
                    <button onClick={() => setCartOpen(false)} className="p-1 rounded-lg hover:opacity-70 transition-opacity" style={{ color: 'var(--text-muted)' }}>
                      <X size={16} />
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto">
                    {cart.length === 0 ? (
                      <div className="py-10 text-center">
                        <ShoppingCart size={28} className="mx-auto mb-2 opacity-15" style={{ color: 'var(--text-muted)' }} />
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>Your cart is empty</p>
                      </div>
                    ) : (
                      <div className="divide-y" style={{ borderColor: 'color-mix(in srgb, var(--border) 50%, transparent)' }}>
                        {cart.map((item) => (
                          <div key={item.id} className="px-5 py-3 flex items-center gap-3 group">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>{item.name}</p>
                              <p className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                                {item.category}{item.pageCount > 1 ? ` · ${item.pageCount} pages` : ''}
                              </p>
                            </div>
                            <p className="text-sm font-black shrink-0 tabular-nums" style={{ color: 'var(--text)' }}>
                              ₱{item.totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                            </p>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/10 transition-all text-red-400 hover:text-red-500 shrink-0"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Total</span>
                        <span className="text-lg font-black tabular-nums" style={{ color: 'var(--text)' }}>
                          ₱{cartTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <a
                        href="/pos"
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all active:scale-[0.98] shadow-lg shadow-indigo-600/20"
                      >
                        Checkout <ArrowRight size={15} />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            <ThemeToggle />

            {/* Auth */}
            {mounted && session?.user ? (
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
                title={`Sign out (${session.user.name || session.user.email})`}
              >
                {session.user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={session.user.image} alt="" className="w-6 h-6 rounded-full ring-2 ring-indigo-500/20" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px] font-black">
                    {(session.user.name?.[0] || session.user.email?.[0] || '?').toUpperCase()}
                  </div>
                )}
                <LogOut size={14} />
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
              >
                <LogIn size={15} />
                Sign In
              </button>
            )}

            {/* Separator */}
            <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--border)' }} />

            <a
              href="/tools"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
            >
              <Calculator size={14} />
              Try Calculator
            </a>
          </div>

          {/* Mobile Actions */}
          <div className="flex sm:hidden items-center gap-1">
            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative p-2 rounded-xl transition-all active:scale-90"
              style={{ color: 'var(--text)' }}
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-indigo-600 text-white text-[10px] font-black rounded-full shadow-lg shadow-indigo-600/30">
                  {cartCount}
                </span>
              )}
            </button>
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

        {/* Mobile Cart Flyout */}
        {cartOpen && mounted && (
          <div className="sm:hidden border-t animate-in slide-in-from-top-2 duration-200" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Cart ({cartCount})</h3>
                <button onClick={() => setCartOpen(false)} className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Close</button>
              </div>
              {cart.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'var(--surface-hover)' }}>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>{item.name}</p>
                          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{item.category}</p>
                        </div>
                        <p className="text-sm font-black shrink-0" style={{ color: 'var(--text)' }}>₱{item.totalPrice.toFixed(2)}</p>
                        <button onClick={() => removeItem(item.id)} className="p-1 text-red-400 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between py-2 mb-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Total</span>
                    <span className="text-lg font-black" style={{ color: 'var(--text)' }}>₱{cartTotal.toFixed(2)}</span>
                  </div>
                  <a href="/pos" className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
                    Checkout <ArrowRight size={15} />
                  </a>
                </>
              )}
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && !cartOpen && (
          <div className="sm:hidden border-t animate-in slide-in-from-top-2 duration-200" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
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
                    {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                  </a>
                );
              })}

              {/* Divider */}
              <div className="h-px my-1" style={{ backgroundColor: 'var(--border)' }} />

              {/* Auth */}
              {mounted && session?.user ? (
                <button
                  onClick={() => { signOut(); setMobileOpen(false); }}
                  className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-bold text-red-500 transition-all active:scale-[0.98]"
                >
                  <LogOut size={16} className="mr-2" />
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => { setAuthOpen(true); setMobileOpen(false); }}
                  className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
                  style={{ color: 'var(--text)' }}
                >
                  <LogIn size={16} className="mr-2" />
                  Sign In / Register
                </button>
              )}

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

      {/* Auth Modal — rendered outside nav to avoid z-index issues */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
};
