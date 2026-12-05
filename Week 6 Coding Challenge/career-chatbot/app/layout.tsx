import type { Metadata, Viewport } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'Career Pathways: free, step-by-step career guidance',
  description:
    'A free, accessible career guide. Find careers, majors and training that fit you, with every fact from trusted public data.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F2F2F7' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
