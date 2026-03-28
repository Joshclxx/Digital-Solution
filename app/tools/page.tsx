import type { Metadata } from 'next';
import { ToolsPage } from '@/components/ToolsPage';

export const metadata: Metadata = {
  title: 'Joshclxx Digital Solution — Pricing Calculator & File Estimator',
  description:
    'Calculate print costs, get instant file estimates, and see why customers choose Joshclxx Digital Solution. Upload a PDF to get real-time pricing.',
  keywords: [
    'print pricing',
    'price calculator',
    'file estimator',
    'PDF analysis',
    'bulk discount',
    'print shop',
  ],
};

export default function ToolsRoute() {
  return <ToolsPage />;
}
