import type { Metadata } from 'next';
import { DigitalStorePage } from '@/components/DigitalStorePage';

export const metadata: Metadata = {
  title: 'Joshclxx Digital Solution — Digital Products & eBooks',
  description:
    'Browse our collection of digital products — coloring books, educational materials, planners, and guides. Instant download via Google Drive.',
  keywords: [
    'ebooks',
    'digital products',
    'coloring books',
    'Philippine history',
    'textbooks',
    'parenting guides',
    'download',
  ],
};

export default function EbooksPage() {
  return <DigitalStorePage />;
}
