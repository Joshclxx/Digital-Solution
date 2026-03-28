import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateAutoReply } from '@/lib/auto-reply';

export interface ContentPrices {
  textOnly: number;
  textWithImage: number;
  fullImage: number;
}

export interface PricingConfig {
  category: string; // Documents, Photo, Stickers
  paperType: string;
  threshold: number;
  bulkDiscount: number; // Global % discount for the whole card
  paperSize?: string; 
  bw?: ContentPrices;
  colored?: ContentPrices;
  sizePrices?: Record<string, number>; 
}

export interface Service {
  id: string;
  name: string;
  price: number;
  icon: string;
  color: string;
}

export interface Product {
  id: string;
  name: string;
  desc: string;
  price: string;       // e.g. "₱3"
  unit: string;        // e.g. "/page"
  image: string;       // URL path (/products/...) or base64 data URL
  badge?: string;      // "Most Popular", "New", etc.
  sortOrder: number;
}

export type DigitalCategory = 'For Kids' | 'Elementary' | 'High School' | 'College' | 'Parenting' | 'Business';

export interface DigitalProduct {
  id: string;
  title: string;
  category: DigitalCategory;
  type: 'PDF' | 'EPUB';
  size: string;
  price: string;
  image: string;
  fileId: string;
  description: string;
  badge?: string;
  sortOrder: number;
}

export interface CartItem {
  id: string;
  name: string;
  pageCount: number;
  category: string;
  pricePerPage: number;
  totalPrice: number;
  originalPrice?: number;
  discountLabel?: string;
  isCustom?: boolean;
}

export interface Transaction {
  id: string;
  timestamp: number;
  items: CartItem[];
  total: number;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'admin';
  text: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  customerName: string;
  customerContact: string;
  messages: ChatMessage[];
  createdAt: number;
  lastMessageAt: number;
  unreadByAdmin: number;
  unreadByCustomer: number;
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-doc',
    name: 'Document Printing',
    desc: 'B&W and colored, all sizes — Letter, Legal, A4',
    price: '₱3',
    unit: '/page',
    image: '/products/document-printing.png',
    badge: 'Most Popular',
    sortOrder: 0,
  },
  {
    id: 'prod-photo',
    name: 'Photo Prints',
    desc: '3R to A4, matte & glossy finish',
    price: '₱15',
    unit: '/print',
    image: '/products/photo-prints.png',
    sortOrder: 1,
  },
  {
    id: 'prod-id',
    name: 'ID Pictures',
    desc: 'Passport, school, and company ID photos',
    price: '₱120',
    unit: '/set',
    image: '/products/id-pictures.png',
    sortOrder: 2,
  },
  {
    id: 'prod-bind',
    name: 'Binding & Reports',
    desc: 'Spiral, tape bind for thesis & reports',
    price: '₱50',
    unit: '/bind',
    image: '/products/binding-reports.png',
    sortOrder: 3,
  },
  {
    id: 'prod-scan',
    name: 'Scanning',
    desc: 'High-resolution digital copies of your docs',
    price: '₱2',
    unit: '/page',
    image: '/products/scanning.png',
    sortOrder: 4,
  },
  {
    id: 'prod-sticker',
    name: 'Stickers & Labels',
    desc: 'Custom stickers for branding & decoration',
    price: '₱5',
    unit: '/piece',
    image: '/products/stickers-labels.png',
    badge: 'New',
    sortOrder: 5,
  },
];

const DEFAULT_DIGITAL_PRODUCTS: DigitalProduct[] = [
  // ── For Kids ──
  { id: 'dp-1', title: 'Alphabets Coloring Book', category: 'For Kids', type: 'PDF', size: '4.3 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '12hNZB8KK3SAAwpCS2hRnYyOBKNTfYUg9', description: 'Fun alphabet coloring pages to help young learners practice their ABCs.', badge: 'Best Seller', sortOrder: 0 },
  { id: 'dp-2', title: 'Animal Alphabet Tracing & Coloring Book', category: 'For Kids', type: 'PDF', size: '1.7 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '12kMsdEsPCQIRw2_HZuPAfzOY8ubmxzBk', description: 'Trace letters while coloring adorable animals — perfect for preschoolers.', sortOrder: 1 },
  { id: 'dp-3', title: 'Pink Unicorn Coloring Book', category: 'For Kids', type: 'PDF', size: '1.4 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '13ST-VkW1cvlqiN9D4W7UlYuB5RyXATX2', description: 'Magical unicorn-themed coloring pages for creative kids.', sortOrder: 2 },
  { id: 'dp-4', title: 'Positive Affirmations Coloring Book for Kids', category: 'For Kids', type: 'PDF', size: '1.8 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '13bqOHYPszj_b_l82mY5E4cZCEp9j5CjC', description: 'Coloring pages with positive affirmations to boost kids\' confidence.', sortOrder: 3 },
  { id: 'dp-5', title: 'Kids\' Safety & Health Coloring Books', category: 'For Kids', type: 'PDF', size: '25.4 MB', price: '₱69', image: '/ebooks/kids-cover.png', fileId: '13cK3JuD_ssZ8m7fPvLriVuDrMWmIMvIa', description: 'Educational coloring pages teaching safety and healthy habits.', sortOrder: 4 },
  { id: 'dp-6', title: 'Symmetry Coloring Book', category: 'For Kids', type: 'PDF', size: '980 KB', price: '₱39', image: '/ebooks/kids-cover.png', fileId: '14goxiwfO1V7oLhhdry_gH5BnowTn1Rep', description: 'Symmetry-based coloring exercises for early math skills.', sortOrder: 5 },
  { id: 'dp-7', title: 'Sports Coloring Book', category: 'For Kids', type: 'PDF', size: '3.4 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '15L5kPSNBlv7gfP5UT__Nmu-sZDax5Ern', description: 'Action-packed sports coloring pages for active young minds.', sortOrder: 6 },
  { id: 'dp-8', title: 'Moana Printable Activity Book', category: 'For Kids', type: 'PDF', size: '1.1 MB', price: '₱49', image: '/ebooks/kids-cover.png', fileId: '13zNuDYHAvgxOorao9BKFGiPrSN7DkbRP', description: 'Fun activities and coloring pages inspired by Moana.', sortOrder: 7 },

  // ── Elementary ──
  { id: 'dp-9', title: 'Alice in Wonderland (Classics Illustrated)', category: 'Elementary', type: 'PDF', size: '11.6 MB', price: '₱79', image: '/ebooks/elementary-cover.png', fileId: '14C2ahF6O5U2FHG7zXMq9n0rufvsSLUcR', description: 'The classic Lewis Carroll adventure in beautifully illustrated form.', sortOrder: 8 },
  { id: 'dp-10', title: 'Beauty and the Beast Notebook Covers', category: 'Elementary', type: 'PDF', size: '1 MB', price: '₱39', image: '/ebooks/elementary-cover.png', fileId: '14-emL47Z-0mQCfHAtIQkfa5I_kHacWp0', description: 'Printable notebook covers featuring Beauty and the Beast designs.', sortOrder: 9 },
  { id: 'dp-11', title: 'Peter Pan', category: 'Elementary', type: 'PDF', size: '4.5 MB', price: '₱79', image: '/ebooks/elementary-cover.png', fileId: '14Ilvn53vyL-lUpoqEeFqQ0kW8HnNkT3N', description: 'The timeless tale of the boy who never grew up.', sortOrder: 10 },
  { id: 'dp-12', title: 'Pinocchio', category: 'Elementary', type: 'PDF', size: '1.2 MB', price: '₱79', image: '/ebooks/elementary-cover.png', fileId: '14FYA6UOF-pmHGSYK6cc4quK5FBDVYQGm', description: 'Disney classic — the story of a wooden puppet who dreams of being real.', sortOrder: 11 },
  { id: 'dp-13', title: 'Winnie the Pooh - The Honey Tree', category: 'Elementary', type: 'PDF', size: '1.8 MB', price: '₱69', image: '/ebooks/elementary-cover.png', fileId: '14Ml5-E8hxNinfzCBVTumJfRJTeUCgkNr', description: 'Follow Pooh Bear on his sweet adventure in the Hundred Acre Wood.', sortOrder: 12 },
  { id: 'dp-14', title: 'The Little Mermaid', category: 'Elementary', type: 'PDF', size: '51.4 MB', price: '₱99', image: '/ebooks/elementary-cover.png', fileId: '14_KBeru-gryp3MngYYeN7d6slShbWKt1', description: 'The enchanting tale of Ariel\'s journey from sea to shore.', badge: 'Popular', sortOrder: 13 },
  { id: 'dp-15', title: 'Snow White and the Seven Dwarfs', category: 'Elementary', type: 'PDF', size: '48.4 MB', price: '₱99', image: '/ebooks/elementary-cover.png', fileId: '14viw-tjM6sMJpNAQL_IBOHNPYew-DTJu', description: 'The beloved classic story of Snow White in full color.', sortOrder: 14 },
  { id: 'dp-16', title: 'Sleeping Beauty', category: 'Elementary', type: 'PDF', size: '50.8 MB', price: '₱99', image: '/ebooks/elementary-cover.png', fileId: '149-9C075bG_ILblNUi-fs_q3JQ1cW93d', description: 'Princess Aurora\'s magical story in richly illustrated pages.', sortOrder: 15 },
  { id: 'dp-17', title: 'Mulan', category: 'Elementary', type: 'PDF', size: '54.3 MB', price: '₱99', image: '/ebooks/elementary-cover.png', fileId: '14R9eTTROvXI4DbB4gA-SqkUSrio0FCQH', description: 'The courageous story of Mulan — a tale of bravery and honor.', sortOrder: 16 },

  // ── High School ──
  { id: 'dp-18', title: 'An Introduction to Philippine History', category: 'High School', type: 'PDF', size: '13.3 MB', price: '₱149', image: '/ebooks/highschool-cover.png', fileId: '15JJ2hBIolHVP98VoPcKUsnxh8cdxwR0x', description: 'By José S. Arcilla, SJ — essential reading for Araling Panlipunan.', badge: 'Essential', sortOrder: 17 },
  { id: 'dp-19', title: 'Readings in Philippine History', category: 'High School', type: 'PDF', size: '53.8 MB', price: '₱149', image: '/ebooks/highschool-cover.png', fileId: '15gbkkGXU3IgYldZsN2u1sor8GvuRW3VV', description: 'By Nicolas Zafra — primary sources and historical documents.', sortOrder: 18 },

  // ── College ──
  { id: 'dp-20', title: 'Knowledge and Pacification', category: 'College', type: 'PDF', size: '29.7 MB', price: '₱199', image: '/ebooks/college-cover.png', fileId: '15QVm6_-ezbi1Fm-5QkdjoRg2z4NERndY', description: 'By Reynaldo Ileto — advanced Philippine Studies scholarship.', sortOrder: 19 },
  { id: 'dp-21', title: 'Zoology (Miller & Harley)', category: 'College', type: 'PDF', size: '98.1 MB', price: '₱199', image: '/ebooks/college-cover.png', fileId: '15bhP-MEqB-xCBfS75MwcuZP3BixmHNAl', description: 'Comprehensive zoology textbook for biology majors.', badge: 'Textbook', sortOrder: 20 },
  { id: 'dp-22', title: 'Academic Course Material', category: 'College', type: 'PDF', size: '44.6 MB', price: '₱149', image: '/ebooks/college-cover.png', fileId: '15QIr1MskKTMaFpXHOncHuR7O36N1jnFK', description: 'General academic course supplementary material.', sortOrder: 21 },

  // ── Parenting ──
  { id: 'dp-23', title: 'Small Steps to Great Parenting', category: 'Parenting', type: 'EPUB', size: '304 KB', price: '₱99', image: '/ebooks/parenting-cover.png', fileId: '153J0qiatX_zxAg9KMUB8zxEfNAG8wpC9', description: 'Practical tips for everyday parenting challenges.', badge: 'New', sortOrder: 22 },
  { id: 'dp-24', title: 'The First Year Is Survival', category: 'Parenting', type: 'EPUB', size: '830 KB', price: '₱99', image: '/ebooks/parenting-cover.png', fileId: '158bYXtIoA_SPwK6R1qyUM6Nk4e3ZiOTk', description: 'Honest guide to surviving and thriving in baby\'s first year.', sortOrder: 23 },
  { id: 'dp-25', title: 'The Whole-Brain Child', category: 'Parenting', type: 'PDF', size: '5 MB', price: '₱129', image: '/ebooks/parenting-cover.png', fileId: '15E9j3ggXLvH4mSawTJALILJDNqncOFQY', description: 'By Daniel J. Siegel — revolutionary strategies for nurturing your child\'s developing mind.', badge: 'Best Seller', sortOrder: 24 },
];

interface StoreState {
  cart: CartItem[];
  history: Transaction[];
  pricing: Record<string, PricingConfig>;
  services: Service[];
  products: Product[];
  digitalProducts: DigitalProduct[];
  conversations: Conversation[];
  adminPin: string;
  isAuthenticated: boolean;
  theme: 'light' | 'dark';
  isBotTyping: Record<string, boolean>;
  
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  finalizeSale: () => void;
  addPricingCategory: (name: string, config: PricingConfig) => void;
  removePricingCategory: (name: string) => void;
  renamePricingCategory: (oldName: string, newName: string) => void;
  updatePricing: (name: string, config: PricingConfig) => void;
  addService: (service: Service) => void;
  removeService: (id: string) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  reorderProduct: (id: string, direction: 'up' | 'down') => void;
  addDigitalProduct: (product: DigitalProduct) => void;
  updateDigitalProduct: (id: string, updates: Partial<DigitalProduct>) => void;
  removeDigitalProduct: (id: string) => void;
  startConversation: (name: string, contact: string, text: string) => string;
  sendMessage: (convId: string, sender: 'customer' | 'admin', text: string) => void;
  markConversationRead: (convId: string, role: 'admin' | 'customer') => void;
  deleteConversation: (id: string) => void;
  triggerAutoReply: (convId: string, userMessage: string) => void;
  setAdminPin: (pin: string) => void;
  clearHistory: () => void;
  login: (pin: string) => boolean;
  logout: () => void;
  toggleTheme: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      history: [],
      adminPin: '0000',
      isAuthenticated: false,
      theme: 'light' as const,
      isBotTyping: {} as Record<string, boolean>,
      
      pricing: {
        'Letter Standard': {
          category: 'Documents',
          paperSize: 'Letter',
          paperType: 'Regular',
          threshold: 100,
          bulkDiscount: 10,
          bw: { textOnly: 3, textWithImage: 5, fullImage: 10 },
          colored: { textOnly: 8, textWithImage: 15, fullImage: 25 }
        }
      },

      services: [
        { id: 'scan', name: 'Scanning', price: 2.0, icon: 'Scan', color: 'bg-orange-50 text-orange-500' },
        { id: 'photo', name: 'Photo Print', price: 15.0, icon: 'Image', color: 'bg-pink-50 text-pink-500' },
        { id: 'bind', name: 'Binding', price: 50.0, icon: 'BookOpen', color: 'bg-purple-50 text-purple-500' },
        { id: 'id', name: 'ID Picture', price: 120.0, icon: 'UserCircle', color: 'bg-blue-50 text-blue-500' },
      ],

      products: DEFAULT_PRODUCTS,
      digitalProducts: DEFAULT_DIGITAL_PRODUCTS,

      conversations: [],

      addItem: (item) => set((state) => ({ cart: [...state.cart, item] })),
      removeItem: (id) =>
        set((state) => ({ cart: state.cart.filter((i) => i.id !== id) })),
      clearCart: () => set({ cart: [] }),
      
      finalizeSale: () =>
        set((state) => {
          if (state.cart.length === 0) return state;
          const total = state.cart.reduce((sum, item) => sum + item.totalPrice, 0);
          return {
            history: [{ id: crypto.randomUUID(), timestamp: Date.now(), items: [...state.cart], total }, ...state.history].slice(0, 100),
            cart: [],
          };
        }),

      addPricingCategory: (name, config) =>
        set((state) => ({ pricing: { ...state.pricing, [name]: config } })),

      removePricingCategory: (name) =>
        set((state) => {
          const newPricing = { ...state.pricing };
          delete newPricing[name];
          return { pricing: newPricing };
        }),

      renamePricingCategory: (oldName, newName) =>
        set((state) => {
          if (oldName === newName) return state;
          const newPricing = { ...state.pricing };
          const config = newPricing[oldName];
          delete newPricing[oldName];
          newPricing[newName] = config;
          return { pricing: newPricing };
        }),

      updatePricing: (name, config) => 
        set((state) => ({ pricing: { ...state.pricing, [name]: config } })),

      addService: (service) =>
        set((state) => ({ services: [...state.services, service] })),

      removeService: (id) =>
        set((state) => ({ services: state.services.filter(s => s.id !== id) })),

      addProduct: (product) =>
        set((state) => ({ products: [...state.products, product] })),

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map(p => p.id === id ? { ...p, ...updates } : p),
        })),

      removeProduct: (id) =>
        set((state) => ({ products: state.products.filter(p => p.id !== id) })),

      reorderProduct: (id, direction) =>
        set((state) => {
          const sorted = [...state.products].sort((a, b) => a.sortOrder - b.sortOrder);
          const idx = sorted.findIndex(p => p.id === id);
          if (idx === -1) return state;
          const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (swapIdx < 0 || swapIdx >= sorted.length) return state;
          // Swap sortOrders
          const temp = sorted[idx].sortOrder;
          sorted[idx] = { ...sorted[idx], sortOrder: sorted[swapIdx].sortOrder };
          sorted[swapIdx] = { ...sorted[swapIdx], sortOrder: temp };
          return { products: sorted };
        }),

      addDigitalProduct: (product) =>
        set((state) => ({ digitalProducts: [...state.digitalProducts, product] })),

      updateDigitalProduct: (id, updates) =>
        set((state) => ({
          digitalProducts: state.digitalProducts.map(p => p.id === id ? { ...p, ...updates } : p),
        })),

      removeDigitalProduct: (id) =>
        set((state) => ({ digitalProducts: state.digitalProducts.filter(p => p.id !== id) })),

      startConversation: (name, contact, text) => {
        const convId = crypto.randomUUID();
        const now = Date.now();
        set((state) => ({
          conversations: [
            {
              id: convId,
              customerName: name,
              customerContact: contact,
              messages: [{ id: crypto.randomUUID(), sender: 'customer' as const, text, timestamp: now }],
              createdAt: now,
              lastMessageAt: now,
              unreadByAdmin: 1,
              unreadByCustomer: 0,
            },
            ...state.conversations,
          ].slice(0, 30),
        }));
        // Trigger auto-reply for the initial message
        get().triggerAutoReply(convId, text);
        return convId;
      },

      sendMessage: (convId, sender, text) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: [...c.messages, { id: crypto.randomUUID(), sender, text, timestamp: Date.now() }],
                  lastMessageAt: Date.now(),
                  unreadByAdmin: sender === 'customer' ? c.unreadByAdmin + 1 : c.unreadByAdmin,
                  unreadByCustomer: sender === 'admin' ? c.unreadByCustomer + 1 : c.unreadByCustomer,
                }
              : c
          ),
        }));
        // Trigger auto-reply when customer sends a message
        if (sender === 'customer') {
          get().triggerAutoReply(convId, text);
        }
      },

      markConversationRead: (convId, role) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  ...(role === 'admin' ? { unreadByAdmin: 0 } : { unreadByCustomer: 0 }),
                }
              : c
          ),
        })),

      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
        })),

      triggerAutoReply: (convId, userMessage) => {
        // Show typing indicator
        set((state) => ({ isBotTyping: { ...state.isBotTyping, [convId]: true } }));
        // Simulate "thinking" delay, then post the auto-reply
        setTimeout(() => {
          const { pricing, services } = get();
          const reply = generateAutoReply(userMessage, { pricing, services });
          // Post reply as admin
          set((state) => ({
            isBotTyping: { ...state.isBotTyping, [convId]: false },
            conversations: state.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: [...c.messages, { id: crypto.randomUUID(), sender: 'admin' as const, text: reply, timestamp: Date.now() }],
                    lastMessageAt: Date.now(),
                    unreadByCustomer: c.unreadByCustomer + 1,
                  }
                : c
            ),
          }));
        }, 1500);
      },

      setAdminPin: (pin) => set({ adminPin: pin }),
      clearHistory: () => set({ history: [] }),
      login: (pin) => {
        if (pin === get().adminPin) {
          set({ isAuthenticated: true });
          return true;
        }
        return false;
      },
      logout: () => set({ isAuthenticated: false }),
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', next === 'dark');
        set({ theme: next });
      },
    }),
    {
      name: 'joshclxx-print-storage',
      version: 1,
      migrate: (persistedState: unknown, version: number) => {
        const state = persistedState as Record<string, unknown>;
        // v0 → v1: driveUrl replaced with fileId on digital products
        if (version === 0 && Array.isArray(state.digitalProducts)) {
          state.digitalProducts = DEFAULT_DIGITAL_PRODUCTS;
        }
        return state;
      },
      partialize: (state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { isAuthenticated, isBotTyping, ...persisted } = state;
        return persisted;
      },
    }
  )
);
