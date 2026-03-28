import type { Metadata } from 'next';
import { LandingPage } from '@/components/LandingPage';

export const metadata: Metadata = {
  title: 'Joshclxx Digital Solution — Print Shop Services & Pricing',
  description: 'Local-first print shop POS. Fast printing, scanning, binding, and photo services. Check prices, estimate costs, and more.',
  keywords: ['print shop', 'printing', 'scanning', 'binding', 'POS', 'price calculator'],
};

export default function Home() {
  return <LandingPage />;
}
