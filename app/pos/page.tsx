'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Toaster } from 'sonner';
import { Dropzone } from '@/components/Dropzone';
import { QuickAdd } from '@/components/QuickAdd';
import { Cart } from '@/components/Cart';
import { AuthGuard } from '@/components/AuthGuard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { History, Shield, LogOut, Bell, X, Trash2, MessageSquare, Send, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { useStore, Conversation } from '@/store/useStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function POSPage() {
  const logout = useStore((s) => s.logout);
  const conversations = useStore((s) => s.conversations);
  const sendMessage = useStore((s) => s.sendMessage);
  const markConversationRead = useStore((s) => s.markConversationRead);
  const deleteConversation = useStore((s) => s.deleteConversation);
  const router = useRouter();

  const [showInbox, setShowInbox] = useState(false);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [mounted, setMounted] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadByAdmin, 0);
  const selectedConv = conversations.find((c) => c.id === selectedConvId);

  // Auto-scroll chat when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages.length]);

  // Mark as read when opening a conversation
  useEffect(() => {
    if (selectedConv && selectedConv.unreadByAdmin > 0) {
      markConversationRead(selectedConv.id, 'admin');
    }
  }, [selectedConv, markConversationRead]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedConvId) return;
    sendMessage(selectedConvId, 'admin', replyText.trim());
    setReplyText('');
  };

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConvId(conv.id);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  };

  const formatChatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  return (
    <AuthGuard>
      <main className="min-h-screen bg-bg text-text pb-24 lg:pb-8">
        <Toaster position="top-right" richColors />
        
        {/* Header */}
        <header className="bg-surface border-b border-border sticky top-0 z-40 backdrop-blur-md bg-surface/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <Image src="/printLogo.png" alt="Joshclxx Digital Solution Logo" width={32} height={32} className="w-7 h-7 md:w-8 md:h-8 object-contain rounded-lg" />
              <div>
                <h1 className="font-bold text-lg md:text-xl tracking-tight leading-none">Joshclxx Digital Solution</h1>
                <p className="text-[8px] md:text-[10px] text-text-muted font-medium uppercase tracking-[0.2em] mt-0.5">POS Terminal</p>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Online
              </div>

              {/* Message Bell */}
              {mounted && (
                <button
                  onClick={() => { setShowInbox(true); setSelectedConvId(null); }}
                  className="relative p-2 text-text-muted hover:text-primary transition-colors"
                  title="Customer Messages"
                >
                  <Bell size={20} />
                  {totalUnread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-red-500 text-white text-[10px] font-black rounded-full shadow-lg shadow-red-500/30 animate-pulse">
                      {totalUnread}
                    </span>
                  )}
                </button>
              )}

              <ThemeToggle />
              <Link 
                href="/admin" 
                className="p-2 text-text-muted hover:text-primary transition-colors"
                title="Admin Panel"
              >
                <Shield size={20} />
              </Link>
              <Link 
                href="/history" 
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-surface-hover hover:bg-border text-text rounded-xl text-xs md:text-sm font-semibold transition-all shadow-sm active:scale-95"
              >
                <History size={16} />
                <span className="hidden xs:inline">History</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 md:px-4 md:py-2 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-xs md:text-sm font-semibold transition-all active:scale-95"
                title="Logout"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
          <div className="flex flex-col lg:flex-row gap-5 sm:gap-6 md:gap-8 items-start">
            
            {/* Left Column: Actions */}
            <div className="flex-1 w-full space-y-5 sm:space-y-6 md:space-y-8">
              <section>
                <div className="mb-3 sm:mb-4 md:mb-6">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold">File Analysis</h2>
                  <p className="text-xs sm:text-sm md:text-base text-text-muted">Drop files to automatically detect pricing or add generic documents.</p>
                </div>
                <Dropzone />
              </section>

              <section>
                <div className="mb-3 sm:mb-4 md:mb-6">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold">Common Services</h2>
                  <p className="text-xs sm:text-sm md:text-base text-text-muted">Quickly add standard services to the current order.</p>
                </div>
                <QuickAdd />
              </section>
            </div>

            {/* Right Column: Checkout */}
            <div className="w-full lg:w-[380px] xl:w-[400px] shrink-0 lg:sticky lg:top-24">
              <Cart />
            </div>

          </div>
        </div>

        {/* Message Inbox Modal */}
        {showInbox && (
          <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowInbox(false)}
            />

            {/* Inbox Panel */}
            <div className="relative w-full max-w-lg bg-surface dark:bg-surface rounded-[24px] border border-border dark:border-white/10 shadow-2xl max-h-[85vh] flex flex-col mt-14">
              
              {!selectedConv ? (
                /* ── Conversation List ── */
                <>
                  <div className="flex items-center justify-between px-6 py-4 border-b border-border dark:border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-indigo-500/10">
                        <MessageSquare size={18} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base">Messages</h3>
                        <p className="text-[10px] text-text-muted font-medium">
                          {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}{totalUnread > 0 ? ` · ${totalUnread} unread` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowInbox(false)}
                      className="p-2 text-text-muted hover:text-text transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1.5">
                    {conversations.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="p-4 rounded-2xl bg-surface-hover dark:bg-white/5 mb-4">
                          <MessageSquare size={32} className="text-text-muted/40" />
                        </div>
                        <p className="text-sm font-bold text-text-muted">No conversations yet</p>
                        <p className="text-xs text-text-muted/60 mt-1 max-w-[220px]">
                          Customer messages from the landing page will appear here.
                        </p>
                      </div>
                    ) : (
                      conversations
                        .sort((a, b) => b.lastMessageAt - a.lastMessageAt)
                        .map((conv) => {
                          const lastMsg = conv.messages[conv.messages.length - 1];
                          return (
                            <div
                              key={conv.id}
                              onClick={() => handleSelectConversation(conv)}
                              className={`group relative p-4 rounded-2xl border transition-all cursor-pointer hover:shadow-sm ${
                                conv.unreadByAdmin > 0
                                  ? 'bg-indigo-50 dark:bg-indigo-500/5 border-indigo-200 dark:border-indigo-500/20'
                                  : 'bg-surface-hover/50 dark:bg-white/[0.02] border-border/30 dark:border-white/5'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-0.5">
                                    {conv.unreadByAdmin > 0 && (
                                      <div className="w-2 h-2 bg-indigo-500 rounded-full shrink-0" />
                                    )}
                                    <p className="font-bold text-sm text-text truncate">{conv.customerName}</p>
                                    <span className="text-[10px] text-text-muted font-medium shrink-0">{formatTime(conv.lastMessageAt)}</span>
                                  </div>
                                  {conv.customerContact && (
                                    <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mb-1 truncate">{conv.customerContact}</p>
                                  )}
                                  {lastMsg && (
                                    <p className="text-xs text-text-muted truncate">
                                      {lastMsg.sender === 'admin' ? 'You: ' : ''}{lastMsg.text}
                                    </p>
                                  )}
                                  {conv.unreadByAdmin > 0 && (
                                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-indigo-500 text-white text-[9px] font-black rounded-full">
                                      {conv.unreadByAdmin} new
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                                  className="p-1.5 text-text-muted/30 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                                  title="Delete conversation"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </>
              ) : (
                /* ── Chat Thread View ── */
                <>
                  {/* Chat Header */}
                  <div className="flex items-center gap-3 px-5 py-4 border-b border-border dark:border-white/10">
                    <button
                      onClick={() => { setSelectedConvId(null); setReplyText(''); }}
                      className="p-1.5 text-text-muted hover:text-text transition-colors"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{selectedConv.customerName}</p>
                      {selectedConv.customerContact && (
                        <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold truncate">{selectedConv.customerContact}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setShowInbox(false)}
                      className="p-1.5 text-text-muted hover:text-text transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-3 bg-surface-hover/30 dark:bg-black/10">
                    {selectedConv.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            msg.sender === 'admin'
                              ? 'bg-indigo-600 text-white rounded-br-md'
                              : 'bg-white dark:bg-white/[0.12] text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 rounded-bl-md shadow-sm'
                          }`}
                        >
                          <p className="font-medium">{msg.text}</p>
                          <p className={`text-[9px] mt-1 ${msg.sender === 'admin' ? 'text-white/60' : 'text-text-muted'}`}>
                            {formatChatTime(msg.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Reply Input */}
                  <form onSubmit={handleSendReply} className="p-4 border-t border-border/40 dark:border-white/10 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type a reply..."
                      autoFocus
                      className="flex-1 px-4 py-3 rounded-xl bg-surface-hover dark:bg-white/5 border border-border dark:border-white/10 text-text text-sm font-medium placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-bold rounded-xl transition-all active:scale-95 disabled:cursor-not-allowed"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
