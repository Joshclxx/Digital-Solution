# Joshclxx Digital Solution — Technical Documentation

> **Version:** 0.5.0 · **Last Updated:** 2026-03-19 · **Stack:** Next.js 16, React 19, Zustand 5, Tailwind CSS 4, Framer Motion 12, TypeScript 5

---

## 1. Product Overview

**Joshclxx Digital Solution** is a **local-first Point-of-Sale (POS) terminal** designed for print shops. It features a **dual-access architecture**: a public customer landing page with interactive pricing tools, and a PIN-protected staff terminal. It runs entirely in the browser with zero backend or database requirements — all data persists via `localStorage` through Zustand's `persist` middleware.

### Core Capabilities

| Capability | Description |
|---|---|
| **Smart PDF Analysis** | Drag-and-drop a PDF to auto-detect page count, paper size (Letter / Legal / A4), and ink coverage (text-only, text+image, full image). |
| **Dynamic Pricing Engine** | Content-aware pricing with configurable B&W / Colored rates per coverage type and automatic bulk discounts. |
| **Cart & Checkout** | Real-time cart with per-item discount badges, savings summary, and one-click sale finalization. |
| **Quick Services** | Operator-defined one-click services (Scanning, Photo Print, Binding, ID Picture) with quantity steppers. |
| **Transaction History** | Browseable history of the last 100 transactions with detailed receipt modals and browser print support. |
| **Admin Dashboard** | PIN-protected panel for managing pricing cards, quick services, and terminal settings. |
| **PDF Report Export** | Generate a professional landscape-A4 sales report as a downloadable PDF. |

---

## 2. Architecture

### 2.1 Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.1.6 |
| UI Library | React | 19.2.3 |
| State Management | Zustand (persisted) | 5.0.11 |
| Styling | Tailwind CSS | 4.x |
| PDF Parsing | pdfjs-dist | 5.5.207 |
| PDF Generation | jsPDF + jspdf-autotable | 4.2.0 / 5.0.7 |
| PDF Manipulation | pdf-lib | 1.17.1 |
| Icons | lucide-react | 0.577.0 |
| Notifications | sonner | 2.0.7 |
| Animations | framer-motion | 12.38.x |
| Drag & Drop | react-dropzone | 15.0.0 |
| Styling Utils | clsx, tailwind-merge | latest |

### 2.2 Project Structure

```
print-pricing/
├── app/
│   ├── layout.tsx          # Root layout — Geist font loading, ThemeHydration, global shell
│   ├── page.tsx            # Public landing page (delegates to LandingPage)
│   ├── globals.css         # Tailwind config, theme tokens, xs breakpoint, scrollbar styles
│   ├── login/
│   │   └── page.tsx        # Staff login (PIN auth → redirects to /pos)
│   ├── pos/
│   │   └── page.tsx        # Protected POS Dashboard (Dropzone, QuickAdd, Cart)
│   ├── admin/
│   │   └── page.tsx        # Protected admin dashboard (pricing CRUD)
│   ├── ebooks/
│   │   └── page.tsx        # Public digital products store (DigitalStorePage)
│   ├── tools/
│   │   └── page.tsx        # Public pricing calculator, estimator, why-choose-us
│   └── history/
│       └── page.tsx        # Protected transaction history page
├── components/
│   ├── AuthGuard.tsx       # Route protection — redirects to /login if unauthenticated
│   ├── LandingPage.tsx     # Public landing page (hero, promo banner, products, digital
│   │                       #   products showcase, floating chat widget, footer)
│   ├── ToolsPage.tsx       # Public tools page (pricing calculator, social proof/reviews,
│   │                       #   file estimator with dropzone)
│   ├── ThemeHydration.tsx  # Client component to sync theme class on <html>
│   ├── ThemeToggle.tsx     # Light/dark mode toggle button
│   ├── Dropzone.tsx        # File upload + PDF analysis + pricing modal
│   ├── Cart.tsx            # Shopping cart + finalize sale + mobile bottom bar
│   ├── QuickAdd.tsx        # Service cards with quantity steppers
│   ├── Receipt.tsx         # Transaction receipt modal with print support
│   ├── TransactionHistory.tsx  # Transaction list with receipt drill-down
│   └── DigitalStorePage.tsx # Digital products storefront (hero, filters, grid, modal)
├── lib/
│   ├── auto-reply.ts       # Smart auto-reply engine (intent matching + reply generation)
│   ├── pdf-analyzer.ts     # Client-side PDF page/size/coverage detection
│   ├── pricing.ts          # Price calculation with bulk discount logic
│   └── export.ts           # PDF report generator (jsPDF + autoTable)
├── store/
│   └── useStore.ts         # Zustand store — all state, actions, type defs
└── public/
    ├── pdf.worker.min.mjs  # PDF.js Web Worker (pre-bundled)
    ├── printLogo.png       # Brand logo used in navbar, chat widget, and footer
    ├── products/           # AI-generated product showcase images (6 PNGs)
    └── ebooks/             # AI-generated digital product cover images (5 PNGs)
```

### 2.3 Data Flow

```
┌─────────────┐     ┌──────────────┐     ┌────────────┐     ┌────────────┐
│  Dropzone   │────▶│ pdf-analyzer │────▶│  pricing   │────▶│   Store    │
│  (upload)   │     │ (parse PDF)  │     │ (calculate)│     │  (Zustand) │
└─────────────┘     └──────────────┘     └────────────┘     └────────────┘
                                                                  │
       ┌──────────────────────────────────────────────────────────┤
       │                    │                    │                 │
       ▼                    ▼                    ▼                 ▼
  ┌─────────┐        ┌───────────┐       ┌───────────┐     ┌──────────┐
  │  Cart   │        │  History  │       │  Receipt  │     │  Admin   │
  │ (items) │        │  (txns)   │       │  (detail) │     │  (CRUD)  │
  └─────────┘        └───────────┘       └───────────┘     └──────────┘
```

### 2.4 State Management (Zustand Store)

**Storage Key:** `joshclxx-print-storage` (localStorage)

#### State Shape

| Property | Type | Description |
|---|---|---|
| `cart` | `CartItem[]` | Active order items |
| `history` | `Transaction[]` | Completed transactions (max 100) |
| `pricing` | `Record<string, PricingConfig>` | Named pricing cards |
| `services` | `Service[]` | Quick-add service definitions |
| `products` | `Product[]` | Landing page product showcase (admin-managed) |
| `digitalProducts` | `DigitalProduct[]` | Digital store product catalog (25 items, 5 categories) |
| `conversations` | `Conversation[]` | Messenger-style chat threads (max 30) |
| `adminPin` | `string` | Admin panel PIN (default: `"0000"`) |
| `isAuthenticated` | `boolean` | Session flag (NOT persisted — resets on refresh) |
| `theme` | `'light' \| 'dark'` | Active color theme (default: `'light'`, persisted) |
| `isBotTyping` | `Record<string, boolean>` | Per-conversation typing indicator (NOT persisted) |

#### Key Actions

| Action | Behavior |
|---|---|
| `addItem(item)` | Appends a `CartItem` to cart |
| `removeItem(id)` | Removes item by UUID |
| `clearCart()` | Empties the cart |
| `finalizeSale()` | Moves cart → history, generates transaction ID, clears cart |
| `addPricingCategory(name, config)` | Creates a new pricing card |
| `removePricingCategory(name)` | Deletes a pricing card by key |
| `renamePricingCategory(old, new)` | Renames card key, preserves config |
| `updatePricing(name, config)` | Overwrites config for existing card |
| `addService(service)` / `removeService(id)` | CRUD for quick services |
| `addProduct(product)` | Adds a product to the landing page showcase |
| `updateProduct(id, updates)` | Updates product fields (name, desc, price, image, badge) |
| `removeProduct(id)` | Deletes a product from the showcase |
| `reorderProduct(id, direction)` | Moves product up/down in display order |
| `startConversation(name, contact, text)` | Creates a new chat conversation (returns convId) |
| `sendMessage(convId, sender, text)` | Appends message to conversation thread; auto-triggers bot reply for customer messages |
| `markConversationRead(convId, role)` | Resets unread count for admin or customer |
| `deleteConversation(id)` | Removes a conversation |
| `triggerAutoReply(convId, userMessage)` | Shows typing indicator for 1.5s, then posts contextual auto-reply as admin |
| `setAdminPin(pin)` | Updates the admin PIN |
| `clearHistory()` | Wipes all transaction history |
| `login(pin)` | Validates PIN → sets `isAuthenticated` → returns `boolean` |
| `toggleTheme()` | Toggles between `'light'` and `'dark'`, syncs `.dark` class on `<html>` |
| `logout()` | Clears `isAuthenticated` flag |

#### Core Interfaces

```typescript
interface CartItem {
  id: string;           // UUID
  name: string;         // File name or service name
  pageCount: number;    // Number of pages / quantity
  category: string;     // Display label (e.g., "Letter Standard | B&W | text Only")
  pricePerPage: number; // Effective per-page price (after any discount)
  totalPrice: number;   // Final line total
  originalPrice?: number;    // Pre-discount total (if applicable)
  discountLabel?: string;    // e.g., "10% Bulk Discount"
  isCustom?: boolean;        // True for quick-add services
}

interface PricingConfig {
  category: string;          // "Documents" | "Photo" | "Stickers"
  paperType: string;         // "Regular" | "Glossy" | "Matte" | etc.
  threshold: number;         // Page count to trigger bulk discount
  bulkDiscount: number;      // Discount percentage
  paperSize?: string;        // "Letter" | "Legal" | "A4" | "Other"
  bw?: ContentPrices;        // { textOnly, textWithImage, fullImage }
  colored?: ContentPrices;   // { textOnly, textWithImage, fullImage }
  sizePrices?: Record<string, number>;  // Photo/sticker per-size prices
}

interface Product {
  id: string;           // UUID
  name: string;         // Display name
  desc: string;         // Short description
  price: string;        // e.g. "₱3"
  unit: string;         // e.g. "/page"
  image: string;        // URL path (/products/...) or base64 data URL
  badge?: string;       // "Most Popular", "New", etc.
  sortOrder: number;    // Display order index
}

interface Transaction {
  id: string;            // UUID
  timestamp: number;     // Date.now() epoch
  items: CartItem[];     // Snapshot of cart at sale time
  total: number;         // Grand total
}

interface ChatMessage {
  id: string;                    // UUID
  sender: 'customer' | 'admin';  // Message author
  text: string;                  // Message body
  timestamp: number;             // Date.now() epoch
}

interface Conversation {
  id: string;               // UUID
  customerName: string;     // Display name
  customerContact: string;  // Phone or email (optional)
  messages: ChatMessage[];  // Thread messages
  createdAt: number;        // Epoch
  lastMessageAt: number;    // Epoch of last message
  unreadByAdmin: number;    // Unread count for admin
  unreadByCustomer: number; // Unread count for customer
}
```

---

## 3. Core Modules

### 3.1 PDF Analyzer (`lib/pdf-analyzer.ts`)

Client-side PDF parsing using **pdfjs-dist** with a pre-bundled Web Worker.

| Detection | Method |
|---|---|
| **Page Count** | `pdf.numPages` |
| **Paper Size** | First-page viewport dimensions → points-to-inches conversion with ±0.5" tolerance |
| **Coverage Type** | Canvas-based pixel saturation analysis on sampled pages (first, middle, last) |

**Coverage Thresholds:**

| Saturation Ratio | Classification |
|---|---|
| `> 0.20` | `fullImage` |
| `> 0.02` | `textWithImage` |
| `≤ 0.02` | `textOnly` |

**Mobile Optimization:** Render scale drops from `0.5` to `0.25` on viewports under 768px. Canvas dimensions are zeroed post-analysis to free GPU memory. Graceful fallback to `textWithImage` if canvas rendering fails.

### 3.2 Pricing Engine (`lib/pricing.ts`)

```
calculatePrice(basePrice, pageCount, threshold, discountPercent) → {
  pricePerPage, totalPrice, originalPrice, discountLabel
}
```

**Logic:**
1. Compute `originalTotal = basePrice × pageCount`
2. If `pageCount ≥ threshold` AND `discountPercent > 0`:
   - Apply `discountPercent` reduction
   - Set `discountLabel` (e.g., `"10% Bulk Discount"`)
3. Return effective per-page and total pricing

### 3.3 PDF Report Export (`lib/export.ts`)

Generates a landscape A4 PDF report using **jsPDF** with **autoTable**:
- Header with business name, timestamp, and total revenue
- Table columns: Date/Time, Transaction ID, Detailed Items & Discounts, Total Amount
- Alternating row colors, styled headers, currency formatting (₱)
- Output: `joshclxx_print_report_YYYY-MM-DD.pdf`

### 3.4 Auto-Reply Engine (`lib/auto-reply.ts`)

Pure function `generateAutoReply(userMessage, storeState)` that builds contextual replies using keyword-based intent detection against live store data.

**Intent Detection Priority:**

| Intent | Keywords (case-insensitive) | Data Source |
|---|---|---|
| Specific Service | Matches any `services[].name` | `state.services` |
| Greeting | `hi`, `hello`, `hey`, `kumusta`, `good morning/afternoon/evening` | Static + service names |
| Bulk Discount | `discount`, `bulk`, `promo`, `deal`, `student` | `state.pricing` threshold & percentage |
| General Printing | `print`, `price`, `rate`, `cost`, `magkano` | First Documents pricing card |
| Operating Hours | `open`, `hours`, `schedule`, `kailan`, `bukas` | Static |
| Fallback | No match | Static acknowledgement |

**Signature Close:** Every reply ends with `"— Joshua will personally follow up shortly! 😊"`

**Integration:** Called automatically via `triggerAutoReply()` in the Zustand store whenever a customer sends a message (both `startConversation` and `sendMessage`). A 1.5-second `setTimeout` simulates "thinking" before the reply is posted.

---

## 4. Page & Route Map

| Route | File | Access | Description |
|---|---|---|---|
| `/` | `app/page.tsx` | Public | Customer landing page — hero, promo banner, products, digital products showcase, chat widget |
| `/ebooks` | `app/ebooks/page.tsx` | Public | Digital products storefront — hero, category filters, product grid, product detail modal with Drive links |
| `/tools` | `app/tools/page.tsx` | Public | Pricing calculator, social proof/reviews, file estimator with dropzone |
| `/api/download/[id]` | `app/api/download/[id]/route.ts` | Public | Proxy download — streams PDF/EPUB from Google Drive with Content-Disposition |
| `/login` | `app/login/page.tsx` | Public | Staff PIN login — redirects to `/pos` on success |
| `/pos` | `app/pos/page.tsx` | Protected | POS dashboard — file analysis, quick services, cart |
| `/history` | `app/history/page.tsx` | Protected | Full transaction history with receipt viewer |
| `/admin` | `app/admin/page.tsx` | Protected | Pricing & service management + terminal settings |

### Authentication Flow

```
  /  (public)           /login              /pos (protected)
  ┌──────────┐         ┌──────────┐        ┌──────────────────┐
  │ Landing  │──Staff──│ PIN Gate │──OK───▶│ POS Dashboard    │
  │ Page     │  Login  │          │        │ ┌─ /admin        │
  │          │         │          │──Fail──│ └─ /history      │
  └──────────┘         └──────────┘        └──────────────────┘
                             ▲                     │
                             └──── AuthGuard ──────┘
                                  (redirect)
```

---

## 5. Component Reference

### 5.1 `Dropzone` — File Upload & Analysis

**File:** `components/Dropzone.tsx` · **Type:** Client Component

**Behavior:**
1. User drops/selects a file (single file only)
2. Shows "Smart Analyzing..." overlay with spinner
3. PDFs → full analysis (pages, size, coverage). Non-PDFs → defaults (1 page, textWithImage, Other)
4. Opens a **full-screen dark modal** showing:
   - File name, page count badge, coverage type badge, detected size badge
   - All available pricing cards with AUTO MATCH highlighting for size-matched cards
   - B&W and Colored mode selection buttons per card
5. On mode selection → price is calculated → item added to cart → modal closes

**Error Handling:** File rejections (too large, invalid type) show toast notifications.

### 5.2 `Cart` — Order Management

**File:** `components/Cart.tsx` · **Type:** Client Component

**Features:**
- Live item list with category tags, per-page pricing, and total
- Discount badges on discounted items with strikethrough original price
- Total savings banner (orange) when discounts are active
- "Finalize Sale" button with `Ctrl+Enter` keyboard shortcut
- **Mobile bottom bar:** Fixed-position floating bar with total and "Pay Now" button (visible on `< lg` screens)

**Hydration Safety:** Uses `mounted` state gate to prevent SSR/client mismatch.

### 5.3 `QuickAdd` — Service Cards

**File:** `components/QuickAdd.tsx` · **Type:** Client Component

**Default Services:**

| Service | Price (₱) | Icon Color |
|---|---|---|
| Scanning | 2.00 | Orange |
| Photo Print | 15.00 | Pink |
| Binding | 50.00 | Purple |
| ID Picture | 120.00 | Blue |

**UX:** Each card has a quantity stepper (min: 1) and an "Add ₱X" button that shows the computed total. Services are fully configurable from the Admin panel.

### 5.4 `Receipt` — Transaction Receipt Modal

**File:** `components/Receipt.tsx` · **Type:** Client Component

**Layout:** Full-screen centered modal with:
- Business header ("Joshclxx Digital Solution · Local-First POS Terminal")
- Transaction metadata grid: ID (truncated 8-char), Date, Time, Item Count
- Itemized breakdown with per-page rate, discount badges, and line totals
- Subtotal → Savings → Grand Total calculation block
- "Paid in Full" stamp
- Close and **Print Receipt** action buttons (triggers `window.print()` with print-specific CSS)

### 5.5 `TransactionHistory` — Transaction List

**File:** `components/TransactionHistory.tsx` · **Type:** Client Component

- Renders all transactions with total, time, and item count
- Click → opens `Receipt` modal for that transaction
- Empty state: dashed border placeholder

### 5.6 `ChatWidget` — Floating Messenger

**File:** `components/LandingPage.tsx` (embedded) · **Type:** Client Component

**Layout:** Bottom-right floating button → slide-up chat panel (370px wide, max 520px tall)

**Features:**
- **Floating bubble**: Gradient indigo button with ping animation and unread count badge
- **Welcome form**: Name (required), phone/email (optional), message textarea → starts a new conversation
- **Chat thread**: Messenger-style bubbles (customer right / admin left) with timestamps, auto-scroll
- **Session persistence**: Active conversation ID stored in `sessionStorage` (`jcx-chat-conv-id`)
- **Unread indicators**: Badge on bubble with bounce animation for unread admin replies
- **Auto mark-read**: When panel opens, unread-by-customer count resets
- **New chat**: Button in header to start a fresh conversation
- **Smart auto-reply**: Every customer message triggers a 1.5s "typing" indicator (three bouncing dots), followed by a contextual bot reply using live pricing/service data
- **Typing indicator**: Three animated dots (`typing-bounce` keyframes) in an admin-styled bubble, auto-scrolled into view

**Hydration Safety:** Uses `mounted` state gate to prevent SSR/client mismatch.

---

## 6. Admin Dashboard (`/admin`)

### 6.1 Authentication

- Global auth via `AuthGuard` component — checks `isAuthenticated` from Zustand store
- Unauthenticated users are redirected to `/login`
- `isAuthenticated` is NOT persisted (sessions reset on page refresh — security for shared terminals)
- Default PIN: `0000` (configurable in Terminal Settings)

### 6.2 Pricing Management

**Unified Card System** supporting three category groups:

| Group | Pricing Model | Fields |
|---|---|---|
| **Documents** | Per-coverage-type pricing (B&W + Colored) | textOnly, textWithImage, fullImage × 2 modes |
| **Photo** | Per-size pricing | 3R, 4R, 5R, 8R, A4, Other |
| **Stickers** | Per-size pricing | Same as Photo |

Each card also defines:
- **Paper Type:** Regular, Glossy, Matte, Satin, Sticker (Matte/Glossy)
- **Paper Size:** Letter, Legal, A4, Other (Documents) or photo sizes (Photo/Stickers)
- **Bulk Threshold:** Page count to activate discount
- **Bulk Discount %:** Percentage reduction when threshold is met

**Operations:** Create, Edit (inline draft mode), Rename, Delete.

### 6.3 Quick Service Management

- Add custom services with name, price, and color theme
- Available color themes: Blue, Orange, Pink, Purple, Green, Cyan
- Remove services individually

### 6.4 Terminal Settings

- Change Admin PIN (4-digit)
- Download sales history as PDF report
- Clear all transaction history (requires PIN confirmation + secondary confirmation)

---

## 7. Theme System (Slate & Indigo)

### 7.1 Color Palette

| Token | Light | Dark |
|---|---|---|
| Primary | `#4F46E5` Indigo Action | `#818CF8` Desaturated Indigo |
| Primary Hover | `#4338CA` Deeper Indigo | `#6366F1` Mid Indigo |
| Primary Glow | `rgba(79,70,229,0.25)` | `rgba(129,140,248,0.25)` |
| Background | `#FFFFFF` Pure White | `#0F172A` Deep Navy |
| Surface | `#FFFFFF` Card/Modal | `#1E293B` Lighter Navy |
| Surface Hover | `#F7F7F5` Warm Off-White | `#334155` Elevated Navy |
| Text | `#1A1A1A` Near Black | `#F8FAFC` Off-White |
| Text Muted | `#6B7280` Neutral Gray | `#94A3B8` Cool Gray |
| Border | `#E5E5E0` Warm Stroke | `#334155` Dark Stroke |
| Scrollbar Thumb | `#D1D1CB` | `#475569` |
| Scrollbar Hover | `#9CA3AF` | `#64748B` |

### 7.2 Implementation

- **CSS Variables** defined in `globals.css` (`:root` for light, `.dark` for dark) — includes `--primary`, `--primary-hover`, `--primary-glow`, `--bg`, `--surface`, `--surface-hover`, `--text`, `--text-muted`, `--border`, `--scrollbar-thumb`, `--scrollbar-hover`
- **Tailwind Integration** via `@theme inline` — semantic tokens like `bg-bg`, `bg-surface`, `text-text`, `text-text-muted`, `border-border`, `bg-primary`, `bg-primary-hover`, `bg-primary-glow`
- **Theme Toggle** — `ThemeToggle` component in navbar and protected page headers (Moon/Sun icon)
- **Persistence** — `theme` state (`'light' | 'dark'`) stored in Zustand (persisted to localStorage)
- **Toggle** — `toggleTheme()` action toggles theme and syncs `.dark` class on `document.documentElement`
- **Hydration** — `ThemeHydration` client component reads persisted theme and syncs `.dark` class on `<html>` element before paint
- **Landing Page** — Supports both light and dark themes, with full semantic token coverage
- **Login Page** — Always dark themed (auth experience)

---

## 8. UI/UX Design System

### 8.1 Design Philosophy

| Principle | Implementation |
|---|---|
| **Local-First** | Zero network dependency — all data in localStorage. "Online" status badge is decorative. |
| **Speed-Optimized** | One-click workflows, keyboard shortcuts (`Ctrl+Enter`), auto-matched pricing cards. |
| **Touch-Friendly** | Large tap targets (`active:scale-95` press feedback), generous padding, mobile-first responsive. |
| **Minimal Cognitive Load** | Auto-detection reduces manual input; modal-driven confirmation flows prevent errors. |

### 8.2 Visual Identity

| Element | Value |
|---|---|
| **Primary Color** | Indigo-600 (`#4F46E5`) / Indigo-400 (`#818CF8` dark) |
| **Background** | White (`#FFFFFF` light) / Deep Navy (`#0F172A` dark) |
| **Font Family** | Geist Sans + Geist Mono (via `next/font`) |
| **Border Radius** | Progressive: `rounded-xl` → `rounded-2xl` → `rounded-[32px]` → `rounded-[40px]` for larger surfaces |
| **Shadows** | Multi-layer: `shadow-sm` for cards, `shadow-xl` for modals, `shadow-2xl shadow-blue-500/30` for CTAs |
| **Iconography** | lucide-react — consistent 16–20px sizing with responsive `md:` scaling |

### 8.3 Responsive Breakpoints

| Breakpoint | Width | Behavior |
|---|---|---|
| `xs` (custom) | ≥480px (`30rem`) | Show inline labels (e.g., "History" link text) |
| `sm` | ≥640px | Expand padding, increase font sizes |
| `md` | ≥768px | Desktop component sizing |
| `lg` | ≥1024px | Two-column layout (POS ← → Cart sidebar), sticky cart |
| `xl` | ≥1280px | Wider cart panel (400px) |

### 8.4 Layout Architecture

```
┌──────────────────────────────────────────────┐
│  Header (sticky, blur backdrop, z-40)        │
│  ┌─Logo──────────────┬────Status─┬──Nav──┐   │
│  └───────────────────┴───────────┴───────┘   │
├──────────────────────────────────────────────┤
│  Content (max-w-7xl, centered)               │
│  ┌──Left Column (flex-1)──┬──Right (380px)─┐ │
│  │  File Analysis Section │  Cart          │ │
│  │  ┌─ Dropzone ────────┐ │  ┌───────────┐ │ │
│  │  └───────────────────┘ │  │ Items     │ │ │
│  │  Common Services       │  │ Totals    │ │ │
│  │  ┌─ QuickAdd Grid ──┐ │  │ Finalize  │ │ │
│  │  └───────────────────┘ │  └───────────┘ │ │
│  └────────────────────────┴────────────────┘ │
├──────────────────────────────────────────────┤
│  Mobile Bottom Bar (fixed, z-50, lg:hidden)  │
│  ┌──Total──────────────────┬──Pay Now──┐     │
│  └─────────────────────────┴───────────┘     │
└──────────────────────────────────────────────┘
```

### 8.5 Interaction Patterns

| Pattern | Implementation |
|---|---|
| **Drag & Drop** | `react-dropzone` with visual feedback (`isDragActive` → blue border + scale) |
| **Modal Overlays** | Full-screen with blur backdrop (`backdrop-blur-md bg-slate-950/60`), animated entry (`animate-in zoom-in-95 slide-in-from-bottom-4`) |
| **Toast Notifications** | Sonner library, positioned top-right, rich colors for success/error states |
| **Press Feedback** | `active:scale-95` / `active:scale-[0.98]` on all interactive elements |
| **Hover States** | Border color shifts (`hover:border-blue-200`), shadow elevation (`hover:shadow-xl`), color transitions |
| **Loading States** | Centered spinner overlay with blur (`Loader2` icon + `animate-spin`) |
| **Empty States** | Centered icon + descriptive text with dashed borders |
| **Keyboard Shortcuts** | `Ctrl+Enter` → Finalize Sale (global keydown listener) |

### 8.6 Component UI Patterns

#### Dropzone Selection Modal (Dark Theme)

- **Full-screen overlay** with `bg-slate-950/60 backdrop-blur-md`
- **Dark modal body** (`bg-slate-900`) with frosted glass borders (`border-white/10`)
- **File metadata badges**: Blue (pages), Green (coverage), Purple (size)
- **Pricing card list**: Cards with `AUTO MATCH` pulse badge for size matches
- **Dual mode buttons**: B&W (hover:blue) and Colored (hover:orange) with icon indicators

#### Cart Component (Light Theme)

- **Card-style container** with rounded corners and subtle border
- **Items**: Slide-in animation, hover border highlight, category badge, strike-through on discount
- **Footer**: Savings banner (orange), grand total in large bold, finalize CTA with keyboard hint
- **Mobile adaptation**: Fixed bottom bar replaces inline checkout on small screens

#### Receipt Modal

- **Faux-receipt styling**: Blue top border, dashed dividers, "Paid in Full" stamp
- **Print-optimized**: Dedicated `@media print` CSS hides all non-receipt content
- **Metadata grid**: 2×2 layout showing ID, Date, Time, Items

### 8.7 Color System

| Usage | Color | Tailwind Class |
|---|---|---|
| Primary actions | Blue | `bg-blue-600`, `text-blue-600` |
| Destructive | Red | `hover:text-red-500`, `border-red-200` |
| Success/Online | Green | `text-green-600`, `bg-green-50` |
| Discounts/Savings | Orange | `text-orange-600`, `bg-orange-50` |
| Coverage/Size badges | Purple | `text-purple-400`, `bg-purple-500/10` |
| Neutral | Slate | Full spectrum from `slate-50` to `slate-950` |

### 8.8 Typography Scale

| Element | Class | Usage |
|---|---|---|
| Page heading | `text-2xl font-bold` | Section titles |
| Card title | `text-lg font-black` | Component headers |
| Body text | `text-sm font-medium` | Descriptions |
| Micro labels | `text-[10px] font-bold uppercase tracking-wider` | Badges, metadata |
| Price display | `text-3xl font-black tracking-tighter` | Grand totals |
| Subtext | `text-xs text-slate-400` | Helper text |

### 8.9 Animation System

| Animation | Trigger | CSS |
|---|---|---|
| Modal entry | Mount | `animate-in zoom-in-95 slide-in-from-bottom-4 duration-300` |
| Fade in | Mount | `animate-in fade-in duration-200/300` |
| Slide in | Item added | `animate-in slide-in-from-right-2 duration-300` |
| Pulse | Status / match | `animate-pulse` |
| Spin | Loading | `animate-spin` |
| Press | Click | `active:scale-95` |
| Progress bar | Scanning | Custom `@keyframes progress` (translateX) |

---

## 8. Configuration

### 8.1 Next.js Config (`next.config.ts`)

```typescript
serverExternalPackages: ['pdfjs-dist']
```

Prevents `pdfjs-dist` from being bundled server-side (it's client-only with a Web Worker).

### 8.2 Tailwind CSS 4 Config (`globals.css`)

- Uses `@theme inline` block for custom tokens
- Custom breakpoint: `--breakpoint-xs: 30rem` (480px)
- Custom CSS variables: `--background`, `--foreground` with dark mode support
- Custom scrollbar styling (`.custom-scrollbar` class)

### 8.3 Default Pricing Card

Pre-configured with one card on first run:

| Property | Value |
|---|---|
| Card Name | Letter Standard |
| Category | Documents |
| Paper Size | Letter |
| Paper Type | Regular |
| Bulk Threshold | 100 pages |
| Bulk Discount | 10% |
| B&W: textOnly | ₱3.00 |
| B&W: textWithImage | ₱5.00 |
| B&W: fullImage | ₱10.00 |
| Colored: textOnly | ₱8.00 |
| Colored: textWithImage | ₱15.00 |
| Colored: fullImage | ₱25.00 |

### 8.4 Default Services

| Service | Price (₱) | Icon | Color |
|---|---|---|---|
| Scanning | 2.00 | Scan | Orange |
| Photo Print | 15.00 | Image | Pink |
| Binding | 50.00 | BookOpen | Purple |
| ID Picture | 120.00 | UserCircle | Blue |

---

## 9. Development

### 9.1 Prerequisites

- Node.js ≥ 18
- Yarn 4.9.4+ (Berry)

### 9.2 Commands

```bash
yarn dev       # Start dev server (http://localhost:3000)
yarn build     # Production build
yarn start     # Start production server
yarn lint      # Run ESLint
```

### 9.3 Key Conventions

- **All interactive components** are `'use client'` with hydration guards (`mounted` state)
- **Currency formatting** uses `toLocaleString('en-PH', { minimumFractionDigits: 2 })` for ₱ (Philippine Peso)
- **UUID generation** via `crypto.randomUUID()` (browser-native)
- **Local-first architecture**: No API routes, no database, no network calls

---

## 10. Glossary

| Term | Meaning |
|---|---|
| **Pricing Card** | A named pricing configuration that defines rates for a specific paper type/size combination |
| **Coverage Type** | PDF content classification: text-only, text with images, or full-page images |
| **Bulk Discount** | Automatic percentage discount applied when page count exceeds a configurable threshold |
| **Finalize Sale** | Action that snapshots the cart into a transaction record and clears the cart |
| **Quick Service** | Pre-defined service (e.g., Scanning, Binding) that can be added to cart with one click |
| **Auto Match** | Visual indicator in the pricing modal when a card's paper size matches the detected PDF size |
