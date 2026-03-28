'use client';

import React, { useState, useEffect } from 'react';
import { useStore, PricingConfig, Product } from '@/store/useStore';
import { ArrowLeft, Shield, Plus, Trash2, Settings, DollarSign, Package, FileDown, Lock, X, Folder, Layers, Type, Image as ImageIcon, Square, Palette, Edit2, Check, RotateCcw, Percent, Upload, ChevronUp, ChevronDown, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { toast, Toaster } from 'sonner';
import { downloadHistoryPDF } from '@/lib/export';
import { AuthGuard } from '@/components/AuthGuard';
import { ThemeToggle } from '@/components/ThemeToggle';

const INITIAL_CARD_STATE = {
  label: '', 
  group: 'Documents',
  paperSize: 'Letter',
  paperType: 'Regular',
  threshold: 100,
  bulkDiscount: 10,
  bw: { textOnly: '' as any, textWithImage: '' as any, fullImage: '' as any },
  colored: { textOnly: '' as any, textWithImage: '' as any, fullImage: '' as any },
  sizePrices: {
    '3R': '' as any,
    '4R': '' as any,
    '5R': '' as any,
    '8R': '' as any,
    'A4': '' as any
  }
};

const INITIAL_SERVICE_STATE = { name: '', price: '' as any, color: 'bg-primary/10 text-primary' };

const INITIAL_PRODUCT_STATE = { name: '', desc: '', price: '', unit: '/page', image: '', badge: '' };

/** Resize an image file to max 400px wide, return base64 data URL */
const resizeImageToBase64 = (file: File, maxWidth = 400): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context failed'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.8));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function AdminPage() {
  const [mounted, setMounted] = useState(false);
  
  // Create/Add State
  const [showAddPricing, setShowAddPricing] = useState(false);
  const [newCard, setNewCard] = useState(INITIAL_CARD_STATE);
  
  // Edit State (Drafting)
  const [editingCardKey, setEditingCardKey] = useState<string | null>(null);
  const [draftCard, setDraftCard] = useState<PricingConfig | null>(null);
  const [draftLabel, setDraftLabel] = useState('');

  // Service State
  const [showAddService, setShowAddService] = useState(false);
  const [newService, setNewService] = useState(INITIAL_SERVICE_STATE);

  const { 
    adminPin, pricing, services, products, updatePricing, 
    addPricingCategory, removePricingCategory, renamePricingCategory,
    addService, removeService, addProduct, updateProduct, removeProduct, reorderProduct,
    clearHistory, setAdminPin,
    history
  } = useStore();

  // Product Management State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState(INITIAL_PRODUCT_STATE);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productDraft, setProductDraft] = useState(INITIAL_PRODUCT_STATE);

  const GROUPS = ['Documents', 'Photo', 'Stickers'];
  const DOC_SIZES = ['Letter', 'Legal', 'A4', 'Other'];
  const PHOTO_SIZES = ['3R', '4R', '5R', '8R', 'A4', 'Other'];
  const PAPER_TYPES = ['Regular', 'Glossy', 'Matte', 'Satin', 'Sticker (Matte)', 'Sticker (Glossy)'];
  
  const COLORS = [
    { label: 'Blue', value: 'bg-primary/10 text-primary' },
    { label: 'Orange', value: 'bg-orange-50 text-orange-500' },
    { label: 'Pink', value: 'bg-pink-50 text-pink-500' },
    { label: 'Purple', value: 'bg-purple-50 text-purple-500' },
    { label: 'Green', value: 'bg-green-50 text-green-600' },
    { label: 'Cyan', value: 'bg-cyan-50 text-cyan-500' },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClosePricing = () => {
    setShowAddPricing(false);
    setNewCard(INITIAL_CARD_STATE);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCard.label) return toast.error('Card label is required');
    const cardKey = newCard.group === 'Documents' ? `${newCard.label} (${newCard.paperSize})` : newCard.label;
    if (pricing[cardKey]) return toast.error('A card already exists');
    
    const config: PricingConfig = {
      category: newCard.group,
      paperType: newCard.paperType,
      threshold: Number(newCard.threshold) || 100,
      bulkDiscount: Number(newCard.bulkDiscount) || 0,
      ...(newCard.group === 'Documents' ? {
        paperSize: newCard.paperSize,
        bw: {
          textOnly: Number(newCard.bw.textOnly) || 0,
          textWithImage: Number(newCard.bw.textWithImage) || 0,
          fullImage: Number(newCard.bw.fullImage) || 0
        },
        colored: {
          textOnly: Number(newCard.colored.textOnly) || 0,
          textWithImage: Number(newCard.colored.textWithImage) || 0,
          fullImage: Number(newCard.colored.fullImage) || 0
        }
      } : {
        sizePrices: Object.fromEntries(
          Object.entries(newCard.sizePrices).map(([size, p]) => [size, Number(p) || 0])
        )
      })
    };
    
    addPricingCategory(cardKey, config);
    handleClosePricing();
    toast.success('Pricing card created');
  };

  const startEditing = (name: string, config: PricingConfig) => {
    setEditingCardKey(name);
    setDraftCard(JSON.parse(JSON.stringify(config)));
    setDraftLabel(config.category === 'Documents' ? name.split(' (')[0] : name);
  };

  const cancelEditing = () => {
    setEditingCardKey(null);
    setDraftCard(null);
    setDraftLabel('');
  };

  const saveEditing = () => {
    if (!draftCard || !editingCardKey) return;
    const newName = draftCard.category === 'Documents' ? `${draftLabel} (${draftCard.paperSize})` : draftLabel;
    if (newName !== editingCardKey && pricing[newName]) return toast.error('A card already exists');
    if (newName !== editingCardKey) renamePricingCategory(editingCardKey, newName);
    updatePricing(newName, draftCard);
    cancelEditing();
    toast.success('Changes saved');
  };

  const handleDraftUpdate = (updates: Partial<PricingConfig>) => {
    if (!draftCard) return;
    setDraftCard({ ...draftCard, ...updates });
  };

  const handleDraftPriceUpdate = (color: 'bw' | 'colored', field: string, value: string) => {
    if (!draftCard || !draftCard[color]) return;
    const numValue = Number(value) || 0;
    const updated = { ...draftCard[color], [field]: numValue };
    setDraftCard({ ...draftCard, [color]: updated } as any);
  };

  const handleDraftSizePriceUpdate = (size: string, value: string) => {
    if (!draftCard || !draftCard.sizePrices) return;
    const numValue = Number(value) || 0;
    const updated = { ...draftCard.sizePrices, [size]: numValue };
    setDraftCard({ ...draftCard, sizePrices: updated });
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.name) return toast.error('Service name is required');
    addService({ id: crypto.randomUUID(), name: newService.name, price: Number(newService.price) || 0, icon: 'Package', color: newService.color });
    setShowAddService(false);
    setNewService(INITIAL_SERVICE_STATE);
    toast.success('Service added');
  };

  const handleSecureClearHistory = () => {
    const confirmPin = prompt('DANGER: Enter Admin PIN to clear all history:');
    if (confirmPin === adminPin) {
      if (confirm('Are you absolutely sure?')) {
        clearHistory();
        toast.success('History cleared');
      }
    } else if (confirmPin !== null) {
      toast.error('Incorrect PIN');
    }
  };

  const handleCloseService = () => {
    setShowAddService(false);
    setNewService(INITIAL_SERVICE_STATE);
  };

  /* ── Product Handlers ── */
  const handleProductImage = async (file: File, target: 'new' | 'edit') => {
    try {
      const b64 = await resizeImageToBase64(file);
      if (target === 'new') setNewProduct(p => ({ ...p, image: b64 }));
      else setProductDraft(p => ({ ...p, image: b64 }));
    } catch {
      toast.error('Failed to load image');
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.image) return toast.error('Name and image are required');
    const maxOrder = products.length > 0 ? Math.max(...products.map(p => p.sortOrder)) + 1 : 0;
    addProduct({
      id: crypto.randomUUID(),
      name: newProduct.name,
      desc: newProduct.desc,
      price: newProduct.price || '₱0',
      unit: newProduct.unit || '/page',
      image: newProduct.image,
      badge: newProduct.badge || undefined,
      sortOrder: maxOrder,
    });
    setShowAddProduct(false);
    setNewProduct(INITIAL_PRODUCT_STATE);
    toast.success('Product added');
  };

  const startEditingProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductDraft({ name: p.name, desc: p.desc, price: p.price, unit: p.unit, image: p.image, badge: p.badge || '' });
  };

  const cancelEditingProduct = () => {
    setEditingProductId(null);
    setProductDraft(INITIAL_PRODUCT_STATE);
  };

  const saveEditingProduct = () => {
    if (!editingProductId) return;
    if (!productDraft.name) return toast.error('Name is required');
    updateProduct(editingProductId, {
      name: productDraft.name,
      desc: productDraft.desc,
      price: productDraft.price || '₱0',
      unit: productDraft.unit || '/page',
      image: productDraft.image,
      badge: productDraft.badge || undefined,
    });
    cancelEditingProduct();
    toast.success('Product updated');
  };

  if (!mounted) return null;

  const groupedPricing = GROUPS.reduce((acc, cat) => {
    acc[cat] = Object.entries(pricing).filter(([_, conf]) => conf.category === cat);
    return acc;
  }, {} as Record<string, [string, any][]>);

  return (
    <AuthGuard>
    <main className="min-h-screen bg-bg text-text">
      <Toaster position="top-right" richColors />
      <header className="bg-surface border-b border-border sticky top-0 z-40 backdrop-blur-md bg-surface/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <Image src="/printLogo.png" alt="Joshclxx Digital Solution Logo" width={32} height={32} className="w-7 h-7 md:w-8 md:h-8 object-contain rounded-lg" />
            <h1 className="font-bold text-base md:text-xl tracking-tight leading-none">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <ThemeToggle />
            <Link href="/pos" className="flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-surface-hover hover:bg-border text-text rounded-lg md:rounded-xl text-xs md:text-sm font-semibold transition-all">
              <ArrowLeft size={14} className="md:w-4 md:h-4" /> 
              <span className="hidden xs:inline">Back to POS</span>
              <span className="xs:hidden">Back</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 md:gap-8">
          
          <div className="lg:col-span-8 space-y-5 sm:space-y-6 md:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <DollarSign className="text-primary w-5 h-5" />
                <h2 className="text-lg md:text-xl font-bold">Pricing Management</h2>
              </div>
              <button onClick={() => setShowAddPricing(true)} className="w-full sm:w-auto p-2.5 bg-primary text-white rounded-lg hover:bg-primary-hover transition-all flex items-center justify-center gap-2 text-xs md:text-sm font-semibold">
                <Plus size={16} /> 
                Add Unified Card
              </button>
            </div>

            {showAddPricing && (
              <div className="bg-surface p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[24px] md:rounded-3xl border-2 border-primary/20 shadow-xl animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg md:text-xl text-text">Create Unified Pricing</h3>
                  <button onClick={handleClosePricing} className="text-text-muted hover:text-text-muted">
                    <X size={20} className="md:w-6 md:h-6" />
                  </button>
                </div>
                <form onSubmit={handleAddCard} className="space-y-6 md:space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="sm:col-span-2 md:col-span-1">
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block">Card Label</label>
                      <input type="text" required value={newCard.label ?? ''} onChange={(e) => setNewCard({...newCard, label: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm" placeholder="e.g. Standard" />
                    </div>
                    <div>
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block">Group</label>
                      <select value={newCard.group ?? ''} onChange={(e) => setNewCard({...newCard, group: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm">
                        {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block tracking-tighter">Bulk Threshold</label>
                      <input type="number" value={newCard.threshold ?? ''} onChange={(e) => setNewCard({...newCard, threshold: Number(e.target.value)})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm" placeholder="100" />
                    </div>
                    <div>
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block tracking-tighter">Disc %</label>
                      <input type="number" value={newCard.bulkDiscount ?? ''} onChange={(e) => setNewCard({...newCard, bulkDiscount: Number(e.target.value)})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm" placeholder="10" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block">Paper Type</label>
                      <select value={newCard.paperType ?? ''} onChange={(e) => setNewCard({...newCard, paperType: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm">
                        {PAPER_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    {newCard.group === 'Documents' && (
                      <div>
                        <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-1 block">Size</label>
                        <select value={newCard.paperSize ?? ''} onChange={(e) => setNewCard({...newCard, paperSize: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-xl outline-none text-sm">
                          {DOC_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  {newCard.group === 'Documents' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                      <div className="space-y-3 md:space-y-4 p-5 md:p-6 bg-surface-hover rounded-[20px] md:rounded-3xl border border-border">
                        <h4 className="font-bold text-xs md:text-sm text-text flex items-center gap-2"><Layers size={14} className="text-text-muted" /> B&W Base (₱)</h4>
                        {['textOnly', 'textWithImage', 'fullImage'].map((field) => (
                          <div key={field} className="space-y-1">
                            <label className="text-[9px] md:text-[10px] font-bold text-text-muted uppercase ml-1">{field}</label>
                            <input type="number" placeholder="0.00" value={(newCard.bw as any)[field] ?? ''} onChange={(e) => setNewCard({...newCard, bw: {...newCard.bw, [field]: e.target.value}})} className="w-full px-4 py-2 bg-white border border-border rounded-xl text-xs md:text-sm" />
                          </div>
                        ))}
                      </div>
                      <div className="space-y-3 md:space-y-4 p-5 md:p-6 bg-orange-50/30 rounded-[20px] md:rounded-3xl border border-orange-100/50">
                        <h4 className="font-bold text-xs md:text-sm text-orange-900 flex items-center gap-2"><Palette size={14} className="text-orange-400" /> Colored Base (₱)</h4>
                        {['textOnly', 'textWithImage', 'fullImage'].map((field) => (
                          <div key={field} className="space-y-1">
                            <label className="text-[9px] md:text-[10px] font-bold text-text-muted uppercase ml-1">{field}</label>
                            <input type="number" placeholder="0.00" value={(newCard.colored as any)[field] ?? ''} onChange={(e) => setNewCard({...newCard, colored: {...newCard.colored, [field]: e.target.value}})} className="w-full px-4 py-2 bg-white border border-orange-200 rounded-xl text-xs md:text-sm" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 md:p-6 bg-primary/10/30 rounded-[20px] md:rounded-3xl border border-primary/20">
                      <h4 className="font-bold text-xs md:text-sm text-blue-900 mb-4 flex items-center gap-2"><ImageIcon size={14} /> Size Base Prices (₱)</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
                        {PHOTO_SIZES.map(size => (
                          <div key={size} className="space-y-1">
                            <label className="text-[9px] md:text-[10px] font-bold text-text-muted uppercase ml-1">{size}</label>
                            <input type="number" placeholder="0.00" value={(newCard.sizePrices as any)[size] ?? ''} onChange={(e) => setNewCard({...newCard, sizePrices: {...newCard.sizePrices, [size]: e.target.value}})} className="w-full px-3 py-1.5 md:px-4 md:py-2 bg-white border border-border rounded-xl text-xs md:text-sm" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button type="submit" className="w-full py-3.5 md:py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-hover transition-all shadow-lg active:scale-95 text-sm md:text-base">Create Pricing Card</button>
                </form>
              </div>
            )}

            {GROUPS.map((catName) => (
              <div key={catName} className="space-y-4 md:space-y-6">
                <div className="flex items-center gap-2 border-b border-border pb-2"><Folder size={16} className="text-text-muted" /><h3 className="font-bold text-text-muted uppercase text-[10px] md:text-xs tracking-widest">{catName}</h3></div>
                <div className="space-y-4 md:space-y-6">
                  {groupedPricing[catName]?.length > 0 ? (
                    groupedPricing[catName].map(([name, config]) => {
                      const isEditing = editingCardKey === name;
                      const activeConfig = isEditing ? draftCard! : config;
                      
                      return (
                        <div key={name} className={`bg-surface p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[24px] md:rounded-[32px] border ${isEditing ? 'border-blue-500 shadow-xl ring-4 ring-blue-50' : 'border-border shadow-sm'} relative group transition-all`}>
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 md:mb-8">
                            <div className="flex-1 space-y-3">
                              {isEditing ? (
                                <input type="text" value={draftLabel ?? ''} onChange={(e) => setDraftLabel(e.target.value)} className="font-bold text-lg md:text-xl text-text bg-surface-hover border border-border px-3 py-1.5 rounded-xl outline-none focus:ring-2 focus:ring-primary w-full max-w-md" autoFocus />
                              ) : (
                                <h3 className="font-bold text-lg md:text-xl text-text">{name}</h3>
                              )}
                              
                              <div className="flex flex-wrap gap-2">
                                {isEditing ? (
                                  <>
                                    <select value={activeConfig.paperSize ?? ''} onChange={(e) => setDraftCard({ ...activeConfig, paperSize: e.target.value })} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-blue-600 border border-primary/20 outline-none">
                                      {(activeConfig.category === 'Photo' ? PHOTO_SIZES : DOC_SIZES).map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <select value={activeConfig.paperType ?? ''} onChange={(e) => setDraftCard({ ...activeConfig, paperType: e.target.value })} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-100 outline-none">
                                      {PAPER_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                    <div className="flex items-center gap-1.5 bg-green-50 px-2 py-0.5 rounded-full border border-green-100 shadow-sm">
                                      <span className="text-[9px] font-bold text-green-600 uppercase tracking-tighter">Bulk @</span>
                                      <input type="number" value={activeConfig.threshold ?? ''} onChange={(e) => setDraftCard({ ...activeConfig, threshold: Number(e.target.value) })} className="w-8 bg-transparent text-[9px] font-bold text-green-700 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 shadow-sm">
                                      <span className="text-[9px] font-bold text-orange-600 uppercase tracking-tighter">Less</span>
                                      <input type="number" value={activeConfig.bulkDiscount ?? ''} onChange={(e) => setDraftCard({ ...activeConfig, bulkDiscount: Number(e.target.value) })} className="w-6 bg-transparent text-[9px] font-bold text-orange-700 outline-none" />
                                      <span className="text-[9px] font-bold text-orange-600">%</span>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-primary/10 text-blue-600">{config.paperSize || 'Various'}</span>
                                    <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-purple-50 text-purple-600">{config.paperType}</span>
                                    <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-green-50 text-green-600">{config.threshold} pgs</span>
                                    <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-orange-50 text-orange-600">-{config.bulkDiscount}%</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 self-end sm:self-auto">
                              {isEditing ? (
                                <>
                                  <button onClick={saveEditing} className="p-2 bg-green-600 text-white rounded-xl shadow-lg shadow-green-500/30 transition-all hover:scale-105" title="Save"><Check size={18} /></button>
                                  <button onClick={cancelEditing} className="p-2 bg-surface-hover text-text-muted rounded-xl hover:bg-slate-200" title="Cancel"><X size={18} /></button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => startEditing(name, config)} className="p-1.5 md:p-2 bg-surface-hover text-text-muted hover:bg-primary/10 hover:text-blue-600 rounded-xl transition-all" title="Edit"><Edit2 size={18} /></button>
                                  <button onClick={() => removePricingCategory(name)} className="p-1.5 md:p-2 bg-surface-hover text-text-muted hover:bg-red-50 hover:text-red-600 rounded-xl transition-all" title="Delete"><Trash2 size={18} /></button>
                                </>
                              )}
                            </div>
                          </div>
                          
                          {activeConfig.category === 'Documents' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                              <div className="space-y-3 md:space-y-4">
                                <p className="text-[9px] md:text-[10px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2"><Layers size={12} /> B&W Base (₱)</p>
                                <div className="divide-y divide-slate-100 border border-border rounded-2xl overflow-hidden">
                                  {['textOnly', 'textWithImage', 'fullImage'].map(field => (
                                    <div key={field} className="p-3 md:p-4 bg-surface-hover/50 flex items-center justify-between gap-4">
                                      <span className="text-[11px] md:text-xs font-bold text-text-muted capitalize truncate">{field.replace(/([A-Z])/g, ' $1')}</span>
                                      {isEditing ? (
                                        <input type="number" value={(activeConfig.bw as any)?.[field] ?? ''} onChange={(e) => handleDraftPriceUpdate('bw', field, e.target.value)} className="w-16 md:w-20 bg-white border border-blue-200 rounded px-2 py-1 text-xs text-center font-bold outline-none" />
                                      ) : (
                                        <span className="text-[11px] md:text-xs font-bold text-text">₱{Number(config.bw?.[field as keyof typeof config.bw] ?? 0).toFixed(2)}</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="space-y-3 md:space-y-4">
                                <p className="text-[9px] md:text-[10px] font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2"><Palette size={12} /> Colored Base (₱)</p>
                                <div className="divide-y divide-orange-100/50 border border-orange-100/50 rounded-2xl overflow-hidden">
                                  {['textOnly', 'textWithImage', 'fullImage'].map(field => (
                                    <div key={field} className="p-3 md:p-4 bg-orange-50/20 flex items-center justify-between gap-4">
                                      <span className="text-[11px] md:text-xs font-bold text-orange-700 capitalize truncate">{field.replace(/([A-Z])/g, ' $1')}</span>
                                      {isEditing ? (
                                        <input type="number" value={(activeConfig.colored as any)?.[field] ?? ''} onChange={(e) => handleDraftPriceUpdate('colored', field, e.target.value)} className="w-16 md:w-20 bg-white border border-orange-200 rounded px-2 py-1 text-xs text-center font-bold outline-none" />
                                      ) : (
                                        <span className="text-[11px] md:text-xs font-bold text-text">₱{Number(config.colored?.[field as keyof typeof config.colored] ?? 0).toFixed(2)}</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                              {PHOTO_SIZES.map((size) => (
                                <div key={size} className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-primary/10/30 border border-primary/20">
                                  <p className="text-[9px] md:text-[10px] font-black text-blue-600 uppercase mb-1 md:mb-2">{size}</p>
                                  {isEditing ? (
                                    <input type="number" value={(activeConfig.sizePrices as any)?.[size] ?? ''} onChange={(e) => handleDraftSizePriceUpdate(size, e.target.value)} className="w-full bg-white border border-border rounded px-1 text-center text-[11px] md:text-xs font-bold outline-none" />
                                  ) : (
                                    <span className="font-bold text-xs md:text-sm text-text">₱{Number((config.sizePrices as any)?.[size] || 0).toFixed(2)}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-6 md:py-8 text-center bg-surface-hover border border-dashed border-border rounded-2xl text-text-muted text-xs md:text-sm">No unified cards here yet</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 space-y-5 sm:space-y-6 md:space-y-8">
            {/* ── Product Showcase Management ── */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="text-primary w-5 h-5" />
                  <h2 className="text-lg md:text-xl font-bold">Product Showcase</h2>
                </div>
                <button onClick={() => setShowAddProduct(true)} className="p-1.5 md:p-2 text-blue-600 hover:bg-primary/10 rounded-lg transition-colors">
                  <Plus className="w-[18px] h-[18px] md:w-5 md:h-5" />
                </button>
              </div>

              {showAddProduct && (
                <div className="bg-surface p-5 md:p-6 rounded-[20px] md:rounded-2xl border-2 border-primary/20 shadow-lg mb-6 animate-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-text text-sm md:text-base">New Product</h3>
                    <button onClick={() => { setShowAddProduct(false); setNewProduct(INITIAL_PRODUCT_STATE); }} className="text-text-muted hover:text-text">
                      <X className="w-[18px] h-[18px] md:w-5 md:h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleAddProduct} className="space-y-3 md:space-y-4">
                    <input type="text" required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm text-text" placeholder="Product Name" />
                    <input type="text" value={newProduct.desc} onChange={e => setNewProduct({ ...newProduct, desc: e.target.value })} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm text-text" placeholder="Short description" />
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm text-text" placeholder="₱3" />
                      <input type="text" value={newProduct.unit} onChange={e => setNewProduct({ ...newProduct, unit: e.target.value })} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm text-text" placeholder="/page" />
                    </div>
                    <input type="text" value={newProduct.badge} onChange={e => setNewProduct({ ...newProduct, badge: e.target.value })} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm text-text" placeholder="Badge (optional): Most Popular, New..." />
                    
                    {/* Image Upload */}
                    <div>
                      <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-2 block">Product Image</label>
                      {newProduct.image ? (
                        <div className="relative rounded-xl overflow-hidden h-32 bg-surface-hover">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => setNewProduct({ ...newProduct, image: '' })} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full">
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                          <Upload size={20} className="text-text-muted mb-1" />
                          <span className="text-xs text-text-muted font-medium">Click to upload</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) handleProductImage(e.target.files[0], 'new'); }} />
                        </label>
                      )}
                    </div>
                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover transition-all text-sm">Add Product</button>
                  </form>
                </div>
              )}

              <div className="bg-surface rounded-2xl sm:rounded-[24px] md:rounded-3xl border border-border overflow-hidden shadow-sm">
                <div className="divide-y divide-border/30">
                  {[...products].sort((a, b) => a.sortOrder - b.sortOrder).map((product) => (
                    <div key={product.id} className="group">
                      {editingProductId === product.id ? (
                        /* ── Editing Mode ── */
                        <div className="p-4 space-y-3 bg-primary/5 border-l-4 border-primary">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Editing</span>
                            <div className="flex gap-1.5">
                              <button onClick={saveEditingProduct} className="p-1.5 bg-green-600 text-white rounded-lg" title="Save"><Check size={14} /></button>
                              <button onClick={cancelEditingProduct} className="p-1.5 bg-surface-hover text-text-muted rounded-lg" title="Cancel"><X size={14} /></button>
                            </div>
                          </div>
                          <input type="text" value={productDraft.name} onChange={e => setProductDraft({ ...productDraft, name: e.target.value })} className="w-full px-3 py-1.5 bg-surface border border-border rounded-lg outline-none text-sm text-text" placeholder="Name" />
                          <input type="text" value={productDraft.desc} onChange={e => setProductDraft({ ...productDraft, desc: e.target.value })} className="w-full px-3 py-1.5 bg-surface border border-border rounded-lg outline-none text-sm text-text" placeholder="Description" />
                          <div className="grid grid-cols-2 gap-2">
                            <input type="text" value={productDraft.price} onChange={e => setProductDraft({ ...productDraft, price: e.target.value })} className="w-full px-3 py-1.5 bg-surface border border-border rounded-lg outline-none text-sm text-text" placeholder="₱X" />
                            <input type="text" value={productDraft.unit} onChange={e => setProductDraft({ ...productDraft, unit: e.target.value })} className="w-full px-3 py-1.5 bg-surface border border-border rounded-lg outline-none text-sm text-text" placeholder="/page" />
                          </div>
                          <input type="text" value={productDraft.badge} onChange={e => setProductDraft({ ...productDraft, badge: e.target.value })} className="w-full px-3 py-1.5 bg-surface border border-border rounded-lg outline-none text-sm text-text" placeholder="Badge (optional)" />
                          {/* Image re-upload */}
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-12 rounded-lg overflow-hidden bg-surface-hover shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={productDraft.image} alt="" className="w-full h-full object-cover" />
                            </div>
                            <label className="flex-1 text-center py-2 border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 text-xs text-text-muted font-medium">
                              Change Image
                              <input type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) handleProductImage(e.target.files[0], 'edit'); }} />
                            </label>
                          </div>
                        </div>
                      ) : (
                        /* ── Display Mode ── */
                        <div className="p-3 md:p-4 flex items-center gap-3">
                          <div className="w-14 h-11 rounded-xl overflow-hidden bg-surface-hover shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-medium text-text text-sm truncate">{product.name}</p>
                              {product.badge && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 uppercase">{product.badge}</span>}
                            </div>
                            <p className="text-[10px] md:text-xs text-text-muted">{product.price}{product.unit}</p>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button onClick={() => reorderProduct(product.id, 'up')} className="p-1 text-text-muted hover:text-text transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100" title="Move up"><ChevronUp size={14} /></button>
                            <button onClick={() => reorderProduct(product.id, 'down')} className="p-1 text-text-muted hover:text-text transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100" title="Move down"><ChevronDown size={14} /></button>
                            <button onClick={() => startEditingProduct(product)} className="p-1 text-text-muted hover:text-blue-600 transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100" title="Edit"><Edit2 size={14} /></button>
                            <button onClick={() => { if (confirm('Delete this product?')) removeProduct(product.id); }} className="p-1 text-text-muted hover:text-red-500 transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100" title="Delete"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {products.length === 0 && (
                    <div className="py-6 text-center text-text-muted text-xs">No products yet</div>
                  )}
                </div>
              </div>
            </section>
            <section>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Package className="text-primary w-5 h-5" />
                  <h2 className="text-lg md:text-xl font-bold">Quick Services</h2>
                </div>
                <button onClick={() => setShowAddService(true)} className="p-1.5 md:p-2 text-blue-600 hover:bg-primary/10 rounded-lg transition-colors">
                  <Plus className="w-[18px] h-[18px] md:w-5 md:h-5" />
                </button>
              </div>
              {showAddService && (
                <div className="bg-surface p-5 md:p-6 rounded-[20px] md:rounded-2xl border-2 border-primary/20 shadow-lg mb-6 animate-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-text text-sm md:text-base">New Service</h3>
                    <button onClick={handleCloseService} className="text-text-muted hover:text-text-muted">
                      <X className="w-[18px] h-[18px] md:w-5 md:h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleAddService} className="space-y-3 md:space-y-4">
                    <input type="text" required value={newService.name ?? ''} onChange={(e) => setNewService({...newService, name: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm" placeholder="Service Name" />
                    <input type="number" required value={newService.price ?? ''} onChange={(e) => setNewService({...newService, price: e.target.value})} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-sm" placeholder="Price (₱)" />
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map((c) => (
                        <button key={c.value} type="button" onClick={() => setNewService({...newService, color: c.value})} className={`w-7 h-7 md:w-8 md:h-8 rounded-full border-2 transition-all ${c.value.split(' ')[0]} ${newService.color === c.value ? 'border-blue-600 scale-110' : 'border-transparent'}`} />
                      ))}
                    </div>
                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover transition-all text-sm">Save Service</button>
                  </form>
                </div>
              )}
              <div className="bg-surface rounded-2xl sm:rounded-[24px] md:rounded-3xl border border-border overflow-hidden shadow-sm">
                <div className="divide-y divide-slate-100">
                  {services.map((service) => (
                    <div key={service.id} className="p-3 md:p-4 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 md:p-2 rounded-lg ${service.color}`}>
                          <Package className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-text text-sm">{service.name}</p>
                          <p className="text-[10px] md:text-xs text-text-muted">₱{Number(service.price).toFixed(2)}</p>
                        </div>
                      </div>
                      <button onClick={() => removeService(service.id)} className="p-1.5 md:p-2 text-slate-300 hover:text-red-500 transition-colors sm:opacity-100 lg:opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-4 h-4 md:w-[18px] md:h-[18px]" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <Settings className="text-primary w-5 h-5" />
                <h2 className="text-lg md:text-xl font-bold">Terminal Settings</h2>
              </div>
              <div className="bg-surface p-4 sm:p-5 md:p-6 rounded-2xl sm:rounded-[24px] md:rounded-3xl border border-border space-y-3 sm:space-y-4 md:space-y-6 shadow-sm">
                <div>
                  <label className="text-[10px] md:text-xs font-bold text-text-muted uppercase mb-2 block">Admin PIN</label>
                  <input type="password" placeholder="New 4-digit PIN" maxLength={4} className="w-full px-4 py-2 bg-surface-hover border border-border rounded-lg outline-none text-black text-sm" onBlur={(e) => {if (e.target.value.length === 4) {setAdminPin(e.target.value); toast.success('PIN updated');}}} />
                </div>
                <div className="pt-4 border-t border-border space-y-2 md:space-y-3">
                  <button onClick={() => downloadHistoryPDF(history)} disabled={history.length === 0} className="w-full py-3 bg-primary/10 text-blue-600 rounded-xl text-xs md:text-sm font-bold hover:bg-blue-100 transition-all flex items-center justify-center gap-2">
                    <FileDown className="w-3.5 h-3.5 md:w-4 md:h-4" /> Download PDF
                  </button>
                  <button onClick={handleSecureClearHistory} className="w-full py-3 border border-red-200 text-red-600 rounded-xl text-xs md:text-sm font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2">
                    <Lock className="w-3.5 h-3.5 md:w-4 md:h-4" /> Clear History
                  </button>
                </div>
              </div>
            </section>
          </div>

        </div>
      </div>
    </main>
    </AuthGuard>
  );
}
