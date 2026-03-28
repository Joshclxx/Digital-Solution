# Joshclxx Digital Solution — Technical Documentation

> **Version:** 1.0.0 · **Last Updated:** 2026-03-28 · **Stack:** Next.js 16, React 19, Zustand 5, Tailwind CSS 4, Framer Motion 12, TypeScript 5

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
| **Admin Dashboard** | PIN-protected panel for managing pricing cards, quick services, product showcase, and terminal settings. |
| **PDF Report Export** | Generate a professional landscape-A4 sales report as a downloadable PDF. |
| **Digital Products Store** | 25+ eBooks and digital products across 6 categories with Google Drive–backed downloads. |
| **3D Promo Carousel** | Coverflow-style banner carousel with video playback, touch swipe, and auto-advance. |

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
│   ├── layout.tsx          # Root layout — Geist + Bebas Neue fonts, ThemeHydration, Navbar, global shell
│   ├── page.tsx            # Public landing page (delegates to LandingPage) + SEO metadata
│   ├── globals.css         # Tailwind config, theme tokens, xs breakpoint, keyframes, scrollbar styles
│   ├── login/
│   │   └── page.tsx        # Staff login (PIN auth → redirects to /pos)
│   ├── pos/
│   │   └── page.tsx        # Protected POS Dashboard (Dropzone, QuickAdd, Cart)
│   ├── admin/
│   │   └── page.tsx        # Protected admin dashboard (pricing, products, services, settings)
│   ├── ebooks/
│   │   └── page.tsx        # Public digital products store (DigitalStorePage)
│   ├── tools/
│   │   └── page.tsx        # Public pricing calculator, estimator, why-choose-us
│   ├── history/
│   │   └── page.tsx        # Protected transaction history page
│   └── api/
│       └── download/[id]/
│           └── route.ts    # Proxy download — streams PDF/EPUB from Google Drive
├── components/
│   ├── Navbar.tsx          # Global navigation bar — logo, nav links, theme toggle, mobile menu
│   ├── AuthGuard.tsx       # Route protection — redirects to /login if unauthenticated
│   ├── LandingPage.tsx     # Public landing page (promo banner, 3D carousel, hero, products,
│   │                       #   digital products showcase, floating chat widget, footer)
│   ├── ToolsPage.tsx       # Public tools page (pricing calculator, social proof/reviews,
│   │                       #   file estimator with dropzone)
│   ├── DigitalStorePage.tsx # Digital products storefront (hero, sticky category filters,
│   │                       #   product grid, animated product detail modal)
│   ├── ThemeHydration.tsx  # Client component to sync theme class on <html>
│   ├── ThemeToggle.tsx     # Light/dark mode toggle button
│   ├── Dropzone.tsx        # File upload + PDF analysis + pricing modal
│   ├── Cart.tsx            # Shopping cart + finalize sale + mobile bottom bar
│   ├── QuickAdd.tsx        # Service cards with quantity steppers
│   ├── Receipt.tsx         # Transaction receipt modal with print support
│   └── TransactionHistory.tsx  # Transaction list with receipt drill-down
├── lib/
│   ├── auto-reply.ts       # Smart auto-reply engine (intent matching + reply generation)
│   ├── pdf-analyzer.ts     # Client-side PDF page/size/coverage detection
│   ├── pricing.ts          # Price calculation with bulk discount logic
│   └── export.ts           # PDF report generator (jsPDF + autoTable)
├── store/
│   └── useStore.ts         # Zustand store — all state, actions, type defs, version migrations
└── public/
    ├── pdf.worker.min.mjs  # PDF.js Web Worker (pre-bundled)
    ├── printLogo.png       # Brand logo used in navbar, chat widget, and footer
    ├── banners/            # Promo carousel assets (3 JPGs + 1 MP4 video)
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
**Store Version:** `1` (with v0→v1 migration for `digitalProducts.fileId` field)

#### State Shape

| Property | Type | Description |
|---|---|---|
| `cart` | `CartItem[]` | Active order items |
| `history` | `Transaction[]` | Completed transactions (max 100) |
| `pricing` | `Record<string, PricingConfig>` | Named pricing cards |
| `services` | `Service[]` | Quick-add service definitions |
| `products` | `Product[]` | Landing page product showcase (admin-managed) |
| `digitalProducts` | `DigitalProduct[]` | Digital store product catalog (25 items, 6 categories) |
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
| `addDigitalProduct(product)` | Adds a digital product to the eBooks store |
| `updateDigitalProduct(id, updates)` | Updates digital product fields |
| `removeDigitalProduct(id)` | Deletes a digital product |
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

type DigitalCategory = 'For Kids' | 'Elementary' | 'High School' | 'College' | 'Parenting' | 'Business';

interface DigitalProduct {
  id: string;           // UUID
  title: string;        // Display name
  category: DigitalCategory;
  type: 'PDF' | 'EPUB'; // File format
  size: string;         // Human-readable file size (e.g., "4.3 MB")
  price: string;        // e.g., "₱49"
  image: string;        // Cover image path (/ebooks/...)
  fileId: string;       // Google Drive file ID for download proxy
  description: string;  // Product description
  badge?: string;       // "Best Seller", "Popular", "New", etc.
  sortOrder: number;    // Display order index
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

#### Store Version Migration

The store uses Zustand's `version` + `migrate` system for backward compatibility:

| From | To | Migration |
|---|---|---|
| `v0` | `v1` | Replaces `driveUrl` with `fileId` on all digital products (resets to defaults) |

Persistence excludes `isAuthenticated` and `isBotTyping` via the `partialize` option.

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
   - Apply `discountPercent` reduction to the **total price** (not per-page)
   - Set `discountLabel` (e.g., `"10% Bulk Discount"`)
3. `pricePerPage` always returns the **original base rate** (discount is not reflected per-page)
4. Return base per-page rate, discounted total, original total, and label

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
| `/` | `app/page.tsx` | Public | Customer landing page — promo carousel, hero, products, digital products showcase, chat widget |
| `/ebooks` | `app/ebooks/page.tsx` | Public | Digital products storefront — hero, sticky category filters, product grid, product detail modal with Drive links |
| `/tools` | `app/tools/page.tsx` | Public | Pricing calculator, social proof/reviews, file estimator with dropzone |
| `/api/download/[id]` | `app/api/download/[id]/route.ts` | Public | Proxy download — streams PDF/EPUB from Google Drive with Content-Disposition |
| `/login` | `app/login/page.tsx` | Public | Staff PIN login — redirects to `/pos` on success |
| `/pos` | `app/pos/page.tsx` | Protected | POS dashboard — file analysis, quick services, cart |
| `/history` | `app/history/page.tsx` | Protected | Full transaction history with receipt viewer |
| `/admin` | `app/admin/page.tsx` | Protected | Pricing, product showcase, service management + terminal settings |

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

### 5.1 `Navbar` — Global Navigation Bar

**File:** `components/Navbar.tsx` · **Type:** Client Component

**Mounted in:** `app/layout.tsx` — renders on every page.

**Features:**
- Sticky fixed-top bar with frosted glass effect (`backdrop-blur(20px) saturate(1.8)`)
- Logo with brand name (truncated to "Joshclxx" on mobile)
- Desktop nav links: Home, Printing (hash link), eBooks, Pricing — active state uses `color-mix` primary tint
- "Try Calculator" CTA button (links to `/tools`)
- `ThemeToggle` integrated
- Mobile: hamburger menu with slide-down panel, active dot indicators

**Nav Links:**

| Label | Href | Active Match |
|---|---|---|
| Home | `/` | `pathname === '/'` |
| Printing | `/#products` | `pathname === '/'` |
| eBooks | `/ebooks` | `pathname === '/ebooks'` |
| Pricing | `/tools` | `pathname === '/tools'` |

### 5.2 `LandingPage` — Public Landing Page

**File:** `components/LandingPage.tsx` · **Type:** Client Component

**Sub-components (rendered in order):**
1. **PromoBanner** — Dismissible top bar with shimmer gradient, promo text, and link to `/tools`
2. **PromoBannerCarousel** — 3D coverflow carousel (see §5.3)
3. **HeroSection** — Tagline ("Print Smarter. Price Instantly."), gradient orbs, dual CTA buttons
4. **TrustBadges** — 4-badge grid (Same-Day, Rush Orders, Local Shop, Quality Guaranteed)
5. **ProductShowcase** — Grid of admin-managed products from store, sorted by `sortOrder`
6. **DigitalProductsShowcase** — Category-filtered preview of digital products (max 6 on "All"), inline product modal
7. **Footer** — Brand logo, links, copyright
8. **ChatWidget** — Floating messenger (see §5.8)

### 5.3 `PromoBannerCarousel` — 3D Coverflow Carousel

**File:** `components/LandingPage.tsx` (embedded) · **Type:** Client Component

**Layout:** Full-width section with 3D perspective (`1400px`) coverflow effect.

**Features:**
- Three visible cards: left (rotateY 35°, scale 0.8, opacity 0.6), center (full), right (rotateY -35°)
- **Video support**: slides with a `video` field render `<video>` elements; video plays only when centered and pauses when not
- Auto-advance: 5s for images, 12s for video slides; pauses on hover/touch
- Touch swipe navigation (50px threshold)
- Dot indicators with active pill animation + prev/next arrow buttons
- Animated title/subtitle sync with current slide (Framer Motion)

**Slides:**

| ID | Type | Title |
|---|---|---|
| `promo-video` | Video | Joshclxx Digital Solution |
| `print` | Image | Premium Printing Services |
| `digital` | Image | Digital Library |
| `discount` | Image | Student & Bulk Discounts |

### 5.4 `Dropzone` — File Upload & Analysis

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

### 5.5 `Cart` — Order Management

**File:** `components/Cart.tsx` · **Type:** Client Component

**Features:**
- Live item list with category tags, per-page pricing, and total
- Discount badges on discounted items with strikethrough original price
- Total savings banner (orange) when discounts are active
- "Finalize Sale" button with `Ctrl+Enter` keyboard shortcut
- **Mobile bottom bar:** Fixed-position floating bar with total and "Pay Now" button (visible on `< lg` screens)

**Hydration Safety:** Uses `mounted` state gate to prevent SSR/client mismatch.

### 5.6 `QuickAdd` — Service Cards

**File:** `components/QuickAdd.tsx` · **Type:** Client Component

**Default Services:**

| Service | Price (₱) | Icon Color |
|---|---|---|
| Scanning | 2.00 | Orange |
| Photo Print | 15.00 | Pink |
| Binding | 50.00 | Purple |
| ID Picture | 120.00 | Blue |

**UX:** Each card has a quantity stepper (min: 1) and an "Add ₱X" button that shows the computed total. Services are fully configurable from the Admin panel.

### 5.7 `Receipt` — Transaction Receipt Modal

**File:** `components/Receipt.tsx` · **Type:** Client Component

**Layout:** Full-screen centered modal with:
- Business header ("Joshclxx Digital Solution · Local-First POS Terminal")
- Transaction metadata grid: ID (truncated 8-char), Date, Time, Item Count
- Itemized breakdown with per-page rate, discount badges, and line totals
- Subtotal → Savings → Grand Total calculation block
- "Paid in Full" stamp
- Close and **Print Receipt** action buttons (triggers `window.print()` with print-specific CSS)

### 5.8 `ChatWidget` — Floating Messenger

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

### 5.9 `ToolsPage` — Pricing & Estimation

**File:** `components/ToolsPage.tsx` · **Type:** Client Component

**Sub-components:**
1. **ToolsHero** — Section intro with gradient orbs
2. **PricingCalculator** — Interactive calculator with card selector, page count slider, B&W/Colored toggle, coverage picker, and live price display
3. **SocialProof** — Stats strip (1,000+ docs, 500+ customers, ₱3 starting, 5★ rating), 3 testimonials with star ratings, quality promise badges
4. **FileEstimator** — Dropzone that analyzes files and shows B&W/Colored price estimates with discount badges
5. **ToolsFooter** — Site navigation links

### 5.10 `DigitalStorePage` — Digital Products Storefront

**File:** `components/DigitalStorePage.tsx` · **Type:** Client Component

**Sub-components:**
1. **HeroBanner** — Stats (product count, categories, starting price, instant download)
2. **CategoryFilter** — Sticky filter bar below navbar with category pills and item counts
3. **ProductGrid** — Responsive grid with hover overlay ("View Details"), category/type badges
4. **ProductModal** — AnimatePresence-animated detail modal with cover image, description, download CTA, and "Preview in Drive" link

**Digital Categories:** For Kids, Elementary, High School, College, Parenting, Business

### 5.11 `TransactionHistory` — Transaction List

**File:** `components/TransactionHistory.tsx` · **Type:** Client Component

- Renders all transactions with total, time, and item count
- Click → opens `Receipt` modal for that transaction
- Empty state: dashed border placeholder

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

### 6.3 Product Showcase Management

**Features:**
- Add new products with name, description, price, unit, optional badge, and uploaded image
- **Image resize**: Uploaded images are automatically resized to max 400px wide and stored as WebP base64 data URLs
- Edit product inline (name, desc, price, unit, badge, image)
- Reorder products with up/down arrows
- Delete products with confirmation

### 6.4 Quick Service Management

- Add custom services with name, price, and color theme
- Available color themes: Blue, Orange, Pink, Purple, Green, Cyan
- Remove services individually

### 6.5 Terminal Settings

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
| Surface Hover | `#F1F5F9` Cool Off-White | `#334155` Elevated Navy |
| Text | `#1A1A1A` Near Black | `#F8FAFC` Off-White |
| Text Muted | `#6B7280` Neutral Gray | `#94A3B8` Cool Gray |
| Border | `#E2E8F0` Slate Stroke | `#334155` Dark Stroke |
| Scrollbar Thumb | `#D1D1CB` | `#475569` |
| Scrollbar Hover | `#9CA3AF` | `#64748B` |

### 7.2 Implementation

- **Dark Mode Variant:** Uses `@custom variant dark (&:where(.dark, .dark *))` to force class-based dark mode (prevents `prefers-color-scheme` from overriding the app toggle)
- **CSS Variables** defined in `globals.css` (`:root` for light, `.dark` for dark) — includes `--primary`, `--primary-hover`, `--primary-glow`, `--bg`, `--surface`, `--surface-hover`, `--text`, `--text-muted`, `--border`, `--scrollbar-thumb`, `--scrollbar-hover`
- **Tailwind Integration** via `@theme inline` — semantic tokens like `bg-bg`, `bg-surface`, `text-text`, `text-text-muted`, `border-border`, `bg-primary`, `bg-primary-hover`, `bg-primary-glow`
- **Theme Toggle** — `ThemeToggle` component in navbar (global) and protected page headers (Moon/Sun icon)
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
| **Font Family** | Geist Sans (`--font-geist-sans`), Geist Mono (`--font-geist-mono`), Bebas Neue (`--font-display`) |
| **Border Radius** | Progressive: `rounded-xl` → `rounded-2xl` → `rounded-[28px]` → `rounded-[32px]` for larger surfaces |
| **Shadows** | Multi-layer: `shadow-sm` for cards, `shadow-xl` for modals, `shadow-2xl shadow-blue-500/30` for CTAs |
| **Iconography** | lucide-react — consistent 16–20px sizing with responsive `md:` scaling |

### 8.3 Responsive Breakpoints

| Breakpoint | Width | Behavior |
|---|---|---|
| `xs` (custom) | ≥480px (`30rem`) | Show inline labels (e.g., "History" link text) |
| `sm` | ≥640px | Expand padding, increase font sizes, show desktop nav |
| `md` | ≥768px | Desktop component sizing |
| `lg` | ≥1024px | Two-column layout (POS ← → Cart sidebar), sticky cart |
| `xl` | ≥1280px | Wider cart panel (400px) |

### 8.4 Layout Architecture

```
┌──────────────────────────────────────────────┐
│  Navbar (fixed, blur backdrop, z-50)         │
│  ┌─Logo──────────────┬────Nav────┬──CTA──┐   │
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
| **Toast Notifications** | Sonner library, positioned top-right (POS/Admin) or top-center (Landing), rich colors for success/error states |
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
| Primary actions | Indigo | `bg-indigo-600`, `text-indigo-600` |
| Destructive | Red | `hover:text-red-500`, `border-red-200` |
| Success/Online | Green | `text-green-600`, `bg-green-50` |
| Discounts/Savings | Orange | `text-orange-600`, `bg-orange-50` |
| Coverage/Size badges | Purple | `text-purple-400`, `bg-purple-500/10` |
| Digital Products | Violet | `text-violet-600`, `bg-violet-500/10` |
| Neutral | Slate | Full spectrum from `slate-50` to `slate-950` |

### 8.8 Typography Scale

| Element | Class | Usage |
|---|---|---|
| Page heading | `text-2xl font-bold` | Section titles |
| Card title | `text-lg font-black` | Component headers |
| Carousel heading | `font-display text-4xl–7xl uppercase` | Promo carousel (Bebas Neue) |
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
| Typing bounce | Chat typing | Custom `@keyframes typing-bounce` |
| Shimmer | Promo banner | Custom `@keyframes shimmer` (background-position) |
| Float | Promo sparkle | Custom `@keyframes float` (translateY) |
| Glow pulse | CTA effects | Custom `@keyframes glow-pulse` (box-shadow) |
| Slide in L/R | Chat messages | Custom `@keyframes slide-in-left/right` |

---

## 9. Configuration

### 9.1 Next.js Config (`next.config.ts`)

```typescript
serverExternalPackages: ['pdfjs-dist']
```

Prevents `pdfjs-dist` from being bundled server-side (it's client-only with a Web Worker).

### 9.2 Tailwind CSS 4 Config (`globals.css`)

- Uses `@theme inline` block for custom tokens
- Custom breakpoint: `--breakpoint-xs: 30rem` (480px)
- Custom CSS variables for light/dark theme properties
- Custom font tokens: `--font-sans`, `--font-mono`, `--font-display`
- Custom scrollbar styling (`.custom-scrollbar` class)
- Body transitions on `background-color` and `color` (200ms ease)

### 9.3 Root Layout (`app/layout.tsx`)

- **Fonts loaded**: Geist Sans, Geist Mono, Bebas Neue (display/carousel headings)
- **Global components**: `ThemeHydration` + `Navbar` rendered for all routes
- **Metadata**: Title, description, icon (`/printLogo.png`)
- **Hydration**: `suppressHydrationWarning` on `<html>` to support theme class injection

### 9.4 Default Pricing Card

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

### 9.5 Default Services

| Service | Price (₱) | Icon | Color |
|---|---|---|---|
| Scanning | 2.00 | Scan | Orange |
| Photo Print | 15.00 | Image | Pink |
| Binding | 50.00 | BookOpen | Purple |
| ID Picture | 120.00 | UserCircle | Blue |

---

## 10. Development

### 10.1 Prerequisites

- Node.js ≥ 18
- Yarn 4.9.4+ (Berry)

### 10.2 Commands

```bash
yarn dev       # Start dev server (http://localhost:3000)
yarn build     # Production build
yarn start     # Start production server
yarn lint      # Run ESLint
```

### 10.3 Key Conventions

- **All interactive components** are `'use client'` with hydration guards (`mounted` state)
- **Currency formatting** uses `toLocaleString('en-PH', { minimumFractionDigits: 2 })` for ₱ (Philippine Peso)
- **UUID generation** via `crypto.randomUUID()` (browser-native)
- **Local-first architecture**: No database, no network calls (except Google Drive download proxy)
- **Image handling**: Product images uploaded via Admin are resized to max 400px wide and stored as WebP base64 data URLs in localStorage

---

## 11. Glossary

| Term | Meaning |
|---|---|
| **Pricing Card** | A named pricing configuration that defines rates for a specific paper type/size combination |
| **Coverage Type** | PDF content classification: text-only, text with images, or full-page images |
| **Bulk Discount** | Automatic percentage discount applied when page count exceeds a configurable threshold |
| **Finalize Sale** | Action that snapshots the cart into a transaction record and clears the cart |
| **Quick Service** | Pre-defined service (e.g., Scanning, Binding) that can be added to cart with one click |
| **Auto Match** | Visual indicator in the pricing modal when a card's paper size matches the detected PDF size |
| **Digital Product** | eBook or downloadable file hosted on Google Drive, proxied through the app's download API |
| **Coverflow** | 3D carousel effect where side cards are rotated and scaled to create depth perception |
| **Store Migration** | Automated data transformation to update persisted localStorage data when the store schema changes |
