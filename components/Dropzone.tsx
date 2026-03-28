'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Loader2, Check, X, Palette, Layers, FileDigit, MonitorCheck, Maximize, AlertCircle } from 'lucide-react';
import { analyzeFile } from '@/lib/pdf-analyzer';
import { calculatePrice } from '@/lib/pricing';
import { useStore } from '@/store/useStore';
import { toast } from 'sonner';

interface PendingFile {
  file: File;
  pageCount: number;
  coverageType: 'textOnly' | 'textWithImage' | 'fullImage';
  detectedSize: string;
  id: string;
}

export const Dropzone = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [pendingFile, setPendingFile] = useState<PendingFile | null>(null);

  const addItem = useStore((state) => state.addItem);
  const pricingCards = useStore((state) => state.pricing);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setIsScanning(true);

      try {
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

        if (isPdf) {
          const analysis = await analyzeFile(file);
          setPendingFile({
            file,
            pageCount: analysis.pageCount,
            coverageType: analysis.coverageType,
            detectedSize: analysis.detectedSize,
            id: crypto.randomUUID()
          });
        } else {
          setPendingFile({
            file,
            pageCount: 1,
            coverageType: 'textWithImage',
            detectedSize: 'Other',
            id: crypto.randomUUID()
          });
        }
      } catch (error) {
        console.error('Scan error:', error);
        toast.error("Error analyzing file. Please try again or use a different file.");
      } finally {
        setIsScanning(false);
      }
    },
    []
  );

  const onDropRejected = useCallback((fileRejections: any[]) => {
    const error = fileRejections[0]?.errors[0];
    console.warn('File rejection:', fileRejections);
    if (error?.code === 'file-too-large') {
      toast.error('File is too large');
    } else if (error?.code === 'file-invalid-type') {
      toast.error('Invalid file type. Please upload a PDF or image.');
    } else {
      toast.error('File upload failed. Check the file type.');
    }
  }, []);

  const handleModeChoice = (cardName: string, mode: 'bw' | 'colored') => {
    if (!pendingFile) return;

    const config = pricingCards[cardName];
    if (!config) return toast.error("Pricing card not found");

    let basePrice = 0;
    let label = '';

    if (config.category === 'Documents') {
      const coverage = pendingFile.coverageType;
      const coveragePrice = mode === 'bw' ? config.bw?.[coverage] : config.colored?.[coverage];

      if (coveragePrice === undefined || coveragePrice === null) {
        toast.error("Pricing not configured for this mode/coverage");
        return;
      }

      basePrice = Number(coveragePrice);
      label = `${cardName} | ${mode === 'bw' ? 'B&W' : 'Colored'} | ${coverage.replace(/([A-Z])/g, ' $1')}`;
    } else {
      const sizeKey = (config.sizePrices?.[pendingFile.detectedSize] !== undefined)
        ? pendingFile.detectedSize
        : Object.keys(config.sizePrices || {})[0];

      if (!sizeKey || config.sizePrices?.[sizeKey] === undefined) {
        toast.error("Pricing not configured for this size");
        return;
      }

      basePrice = Number(config.sizePrices[sizeKey]);
      label = `${cardName} | ${sizeKey}`;
    }

    const pricing = calculatePrice(
      basePrice,
      pendingFile.pageCount,
      config.threshold || 100,
      config.bulkDiscount || 0
    );

    addItem({
      id: crypto.randomUUID(),
      name: pendingFile.file.name,
      pageCount: pendingFile.pageCount,
      category: label,
      pricePerPage: pricing.pricePerPage,
      totalPrice: pricing.totalPrice,
      originalPrice: pricing.originalPrice,
      discountLabel: pricing.discountLabel,
    });

    toast.success(`Added: ${pendingFile.file.name}`);
    setPendingFile(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    multiple: false,
    disabled: isScanning
  });

  const availableCards = Object.keys(pricingCards);

  return (
    <div className="relative">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl sm:rounded-[24px] md:rounded-[40px] p-6 sm:p-8 md:p-16 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 sm:gap-4 md:gap-6 backdrop-blur-sm
          ${isDragActive ? 'border-indigo-500 scale-[1.01]' : 'hover:border-indigo-400'}
          ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        style={{
          backgroundColor: isDragActive ? 'color-mix(in srgb, var(--primary) 8%, var(--surface-hover))' : 'var(--surface-hover)',
          borderColor: isDragActive ? undefined : 'var(--border)',
        }}
      >
        <input {...getInputProps()} />
        <div className="p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-[18px] md:rounded-[24px] bg-indigo-600 text-white shadow-2xl shadow-indigo-500/30">
          <Upload size={28} className="sm:w-8 sm:h-8 md:w-10 md:h-10" />
        </div>
        <div className="text-center">
          <p className="text-lg sm:text-xl md:text-2xl font-black tracking-tight" style={{ color: 'var(--text)' }}>
            {isDragActive ? 'Drop to start' : 'Drop file or click to upload'}
          </p>
          <p className="text-[11px] sm:text-xs md:text-sm font-bold mt-1 md:mt-2 max-w-[220px] sm:max-w-[240px] md:max-w-xs mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Drag your file here or click to browse. Pages, size, and color detected automatically.
          </p>
        </div>
      </div>

      {/* Selection Modal (Full Screen Overlay) */}
      {pendingFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-6 md:p-10">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300"
            onClick={() => setPendingFile(null)}
          />

          <div className="relative w-full max-w-2xl bg-slate-900 rounded-2xl sm:rounded-[24px] md:rounded-[40px] shadow-2xl border border-white/10 flex flex-col max-h-[95vh] md:max-h-[90vh] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className="p-4 sm:p-5 md:p-8 border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-black text-lg sm:text-xl md:text-2xl truncate tracking-tight">{pendingFile.file.name}</h3>
                  <div className="flex flex-wrap gap-2 md:gap-3 mt-3">
                    <div className="flex items-center gap-1.5 text-blue-400 font-bold text-[10px] md:text-xs uppercase tracking-wider bg-blue-500/10 px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl border border-blue-500/20">
                      <FileDigit size={12} className="md:w-[14px] md:h-[14px]" /> {pendingFile.pageCount} Pages
                    </div>
                    <div className="flex items-center gap-1.5 text-green-400 font-bold text-[10px] md:text-xs uppercase tracking-wider bg-green-500/10 px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl border border-green-500/20">
                      <MonitorCheck size={12} className="md:w-[14px] md:h-[14px]" /> {pendingFile.coverageType.replace(/([A-Z])/g, ' $1')}
                    </div>
                    <div className="flex items-center gap-1.5 text-purple-400 font-bold text-[10px] md:text-xs uppercase tracking-wider bg-purple-500/10 px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl border border-purple-500/20">
                      <Maximize size={12} className="md:w-[14px] md:h-[14px]" /> Size: {pendingFile.detectedSize}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setPendingFile(null)}
                  className="p-2 md:p-3 bg-white/5 hover:bg-red-500 text-white rounded-xl md:rounded-2xl transition-all shadow-lg active:scale-90"
                >
                  <X size={20} className="md:w-6 md:h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-8 space-y-3 sm:space-y-4 md:space-y-6 custom-scrollbar bg-slate-900">
              {availableCards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <AlertCircle size={48} className="text-slate-600 mb-4" />
                  <p className="text-slate-400 font-bold">No pricing cards configured.</p>
                  <p className="text-slate-500 text-xs mt-2">Please add pricing in the Admin Panel first.</p>
                </div>
              ) : (
                <>
                  <p className="text-slate-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] mb-2 md:mb-4 text-center">Confirm Pricing Card & Mode</p>
                  <div className="grid grid-cols-1 gap-3 md:gap-4">
                    {availableCards.map(cardName => {
                      const card = pricingCards[cardName];
                      const isMatch = card.paperSize === pendingFile.detectedSize;

                      return (
                        <div
                          key={cardName}
                          className={`rounded-2xl sm:rounded-[24px] md:rounded-[32px] p-3 sm:p-4 md:p-6 border transition-all duration-300 ${isMatch
                            ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_40px_rgba(59,130,246,0.15)]'
                            : 'bg-white/[0.03] border-white/5 opacity-70 hover:opacity-100 hover:bg-white/[0.05]'
                            }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 md:mb-6">
                            <div className="flex items-center gap-2 md:gap-3">
                              <span className="text-white font-black text-base md:text-lg uppercase tracking-tight">{cardName}</span>
                              {isMatch && (
                                <span className="text-[8px] md:text-[10px] bg-blue-500 text-white px-2 py-0.5 md:px-2.5 md:py-1 rounded-full font-black tracking-widest animate-pulse shadow-lg shadow-blue-500/40">
                                  AUTO MATCH
                                </span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <span className="text-[8px] md:text-[10px] bg-white/5 text-slate-400 px-2 py-0.5 md:px-3 md:py-1 rounded-lg font-bold uppercase border border-white/5">{card.paperSize}</span>
                              <span className="text-[8px] md:text-[10px] bg-white/5 text-slate-400 px-2 py-0.5 md:px-3 md:py-1 rounded-lg font-bold uppercase border border-white/5">{card.paperType}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 md:gap-4">
                            <button
                              onClick={() => handleModeChoice(cardName, 'bw')}
                              className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 sm:gap-3 py-2.5 sm:py-3 md:py-4 bg-white/5 hover:bg-blue-600 rounded-xl sm:rounded-[16px] md:rounded-[20px] transition-all border border-white/5 active:scale-95 group/btn shadow-sm"
                            >
                              <Layers size={18} className="text-slate-400 group-hover/btn:text-white transition-colors md:w-5 md:h-5" />
                              <span className="text-white font-black text-[10px] md:text-xs uppercase tracking-widest">B&W</span>
                            </button>

                            <button
                              onClick={() => handleModeChoice(cardName, 'colored')}
                              className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 sm:gap-3 py-2.5 sm:py-3 md:py-4 bg-white/5 hover:bg-orange-600 rounded-xl sm:rounded-[16px] md:rounded-[20px] transition-all border border-white/5 active:scale-95 group/btn shadow-sm"
                            >
                              <Palette size={18} className="text-orange-400 group-hover/btn:text-white transition-colors md:w-5 md:h-5" />
                              <span className="text-white font-black text-[10px] md:text-xs uppercase tracking-widest">Colored</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="p-4 md:p-6 bg-white/[0.02] border-t border-white/5 text-center">
              <p className="text-slate-500 text-[9px] md:text-[10px] font-bold">Select a mode to add this file to your current order</p>
            </div>
          </div>
        </div>
      )}

      {isScanning && (
        <div
          className="absolute inset-0 z-50 rounded-2xl sm:rounded-[24px] md:rounded-[40px] backdrop-blur-md flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300"
          style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 90%, transparent)' }}
        >
          <Loader2 className="animate-spin text-indigo-600" size={48} />
          <div className="text-center">
            <h3 className="text-lg font-black" style={{ color: 'var(--text)' }}>Smart Analyzing...</h3>
            <p className="text-sm font-bold" style={{ color: 'var(--text-muted)' }}>Detecting Pages, Size, and Coverage</p>
          </div>
        </div>
      )}
    </div>
  );
};
