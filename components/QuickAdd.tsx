"use client";

import React, { useState } from "react";
import { useStore } from "@/store/useStore";
import { Plus, Minus, Package, ShoppingCart } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Plus,
  Minus,
  Package,
  ShoppingCart,
};

export const QuickAdd = () => {
  const addItem = useStore((state) => state.addItem);
  const services = useStore((state) => state.services);

  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const handleQtyChange = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const handleAdd = (service: (typeof services)[0]) => {
    const qty = quantities[service.id] || 1;
    addItem({
      id: crypto.randomUUID(),
      name: service.name,
      pageCount: qty,
      category: "Service",
      pricePerPage: service.price,
      totalPrice: service.price * qty,
      isCustom: true,
    });
    setQuantities((prev) => ({ ...prev, [service.id]: 1 }));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4 mt-4 md:mt-8">
      {services.map((service) => {
        const Icon = iconMap[service.icon] || Package;
        const currentQty = quantities[service.id] || 1;

        return (
          <div
            key={service.id}
            className="flex flex-col p-3 md:p-4 rounded-[24px] md:rounded-[32px] border border-border bg-surface hover:border-primary/30 hover:shadow-xl transition-all group"
          >
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4 px-1">
              <div
                className={`p-2 md:p-2.5 rounded-xl md:rounded-2xl ${service.color} shrink-0 shadow-sm`}
              >
                <Icon size={18} className="md:w-5 md:h-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-black text-text text-xs md:text-sm truncate leading-none mb-1">
                  {service.name}
                </span>
                <span className="text-[9px] md:text-[10px] font-bold text-text-muted uppercase tracking-wider">
                  ₱{service.price.toFixed(2)} ea
                </span>
              </div>
            </div>

            {/* UX Optimized Mini Stepper Bar */}
            <div className="flex items-center gap-2 bg-surface-hover/80 rounded-xl md:rounded-2xl p-1 md:p-1.5 border border-border/50 mt-auto">
              <div className="flex items-center bg-surface rounded-lg md:rounded-xl shadow-sm border border-border/60 p-0.5">
                <button
                  onClick={() => handleQtyChange(service.id, -1)}
                  className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center hover:bg-surface-hover text-text-muted hover:text-red-500 rounded-lg transition-colors active:scale-90"
                >
                  <Minus className="w-2.5 h-2.5 md:w-3 md:h-3" strokeWidth={3} />
                </button>
                <span className="w-6 md:w-7 text-center font-black text-text text-[10px] md:text-xs">
                  {currentQty}
                </span>
                <button
                  onClick={() => handleQtyChange(service.id, 1)}
                  className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center hover:bg-surface-hover text-text-muted hover:text-green-600 rounded-lg transition-colors active:scale-90"
                >
                  <Plus className="w-2.5 h-2.5 md:w-3 md:h-3" strokeWidth={3} />
                </button>
              </div>

              <button
                onClick={() => handleAdd(service)}
                className="flex-1 h-7 md:h-8 bg-text text-bg font-black text-[9px] md:text-[10px] uppercase tracking-widest rounded-lg md:rounded-xl hover:bg-primary transition-all flex items-center justify-center gap-1 md:gap-2 active:scale-[0.96] shadow-sm"
              >
                Add ₱{(service.price * currentQty).toFixed(0)}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
