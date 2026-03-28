/**
 * Smart Auto-Reply Engine
 * 
 * Pure function that generates contextual replies based on keyword
 * intent matching against live store data (pricing, services).
 */

import type { PricingConfig, Service } from '@/store/useStore';

/* ──────────────────────────────────────
   Types
   ────────────────────────────────────── */

interface AutoReplyState {
  pricing: Record<string, PricingConfig>;
  services: Service[];
}

type Intent =
  | { type: 'service'; service: Service }
  | { type: 'printing' }
  | { type: 'bulk_discount' }
  | { type: 'hours' }
  | { type: 'greeting' }
  | { type: 'fallback' };

/* ──────────────────────────────────────
   Keyword Patterns (case-insensitive)
   ────────────────────────────────────── */

const GREETING_RE = /\b(hi|hello|hey|helo|kumusta|good\s*(morning|afternoon|evening))\b/i;
const HOURS_RE    = /\b(open|hours?|time|sched(ule)?|kailan|bukas|close|sarado)\b/i;
const BULK_RE     = /\b(discount|bulk|promo|deal|student|marami|dami)\b/i;
const PRINT_RE    = /\b(print|price|rate|cost|how\s*much|magkano|presyo|bayad)\b/i;

/* ──────────────────────────────────────
   Signature Close
   ────────────────────────────────────── */

const SIGN_OFF = '\n\n— Joshua will personally follow up shortly! 😊';

/* ──────────────────────────────────────
   Helpers
   ────────────────────────────────────── */

/** Format peso amount */
const peso = (n: number) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;

/** Find the first Documents pricing card */
function getDocumentCard(pricing: Record<string, PricingConfig>): [string, PricingConfig] | null {
  const entry = Object.entries(pricing).find(([, c]) => c.category === 'Documents');
  return entry ?? null;
}

/* ──────────────────────────────────────
   Intent Detection
   ────────────────────────────────────── */

function detectIntent(message: string, state: AutoReplyState): Intent {
  const lower = message.toLowerCase();

  // 1. Check for specific service mentions
  for (const svc of state.services) {
    const name = svc.name.toLowerCase();
    // Match the service name or common shorthand
    if (lower.includes(name) || lower.includes(name.replace(/\s+/g, ''))) {
      return { type: 'service', service: svc };
    }
  }

  // 2. Greeting (check before generic print to avoid "hi, print prices?" losing the greeting)
  if (GREETING_RE.test(lower) && !PRINT_RE.test(lower) && !BULK_RE.test(lower)) {
    return { type: 'greeting' };
  }

  // 3. Bulk discount keywords
  if (BULK_RE.test(lower)) {
    return { type: 'bulk_discount' };
  }

  // 4. General printing / pricing
  if (PRINT_RE.test(lower)) {
    return { type: 'printing' };
  }

  // 5. Operating hours
  if (HOURS_RE.test(lower)) {
    return { type: 'hours' };
  }

  // 6. Fallback
  return { type: 'fallback' };
}

/* ──────────────────────────────────────
   Reply Generation
   ────────────────────────────────────── */

function buildReply(intent: Intent, state: AutoReplyState): string {
  switch (intent.type) {
    case 'service': {
      const { service } = intent;
      return `${service.name} is ${peso(service.price)} per unit. You can add it directly from our Quick Services panel when you visit the shop!${SIGN_OFF}`;
    }

    case 'printing': {
      const card = getDocumentCard(state.pricing);
      if (!card) {
        return `We offer document, photo, and sticker printing at competitive rates! Visit us for a full price list.${SIGN_OFF}`;
      }
      const [name, config] = card;
      const lines: string[] = [`Here are our ${name} document rates:`];

      if (config.bw) {
        lines.push('');
        lines.push('🖨️ B&W:');
        lines.push(`  • Text Only — ${peso(config.bw.textOnly)}/page`);
        lines.push(`  • Text + Image — ${peso(config.bw.textWithImage)}/page`);
        lines.push(`  • Full Image — ${peso(config.bw.fullImage)}/page`);
      }
      if (config.colored) {
        lines.push('');
        lines.push('🎨 Colored:');
        lines.push(`  • Text Only — ${peso(config.colored.textOnly)}/page`);
        lines.push(`  • Text + Image — ${peso(config.colored.textWithImage)}/page`);
        lines.push(`  • Full Image — ${peso(config.colored.fullImage)}/page`);
      }

      return lines.join('\n') + SIGN_OFF;
    }

    case 'bulk_discount': {
      const card = getDocumentCard(state.pricing);
      if (!card) {
        return `Yes, we do offer bulk discounts! Ask us for more details when you visit.${SIGN_OFF}`;
      }
      const [, config] = card;
      if (config.bulkDiscount > 0 && config.threshold > 0) {
        return `Yes! Orders of ${config.threshold}+ pages automatically get ${config.bulkDiscount}% off. The discount is applied at checkout — no coupon needed! 🎉${SIGN_OFF}`;
      }
      return `We can arrange special pricing for large orders. Let us know how many pages you need!${SIGN_OFF}`;
    }

    case 'hours':
      return `We're open Monday–Saturday, 8:00 AM – 8:00 PM. Closed on Sundays and holidays. Walk-ins are always welcome! 🕐${SIGN_OFF}`;

    case 'greeting': {
      const serviceNames = state.services.map((s) => s.name).join(', ');
      return `Hello! 👋 Welcome to Joshclxx Digital Solution! We offer ${serviceNames}, and more. How can we help you today?${SIGN_OFF}`;
    }

    case 'fallback':
    default:
      return `Thanks for your message! I've noted your inquiry and Joshua will get back to you very soon. In the meantime, feel free to ask about our printing rates, services, or bulk discounts!${SIGN_OFF}`;
  }
}

/* ──────────────────────────────────────
   Public API
   ────────────────────────────────────── */

/**
 * Generate an auto-reply based on the user's message and current store state.
 * Pure function — no side effects.
 */
export function generateAutoReply(userMessage: string, storeState: AutoReplyState): string {
  const intent = detectIntent(userMessage, storeState);
  return buildReply(intent, storeState);
}
