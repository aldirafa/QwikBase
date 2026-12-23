import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import '@fontsource-variable/gabarito/index.css';
import 'katex/dist/katex.min.css';
import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Footer, Header, PreviewBar } from '@/components/chrome';
import { Toaster } from '@/components/toast';
import { t } from '@/lib/teks';

export const metadata: Metadata = {
  title: { default: 'QwikBase, knowledge base untuk sekolah', template: '%s | QwikBase' },
  icons: '/icon.svg',
  description:
    'Pratinjau QwikBase: tempat guru membagikan materi dan siswa menemukannya lagi. Sumber terbuka.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#isi"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
        >
          {t.nav.skip}
        </a>
        <PreviewBar />
        <Header />
        <main id="isi" className="flex-1">
          {children}
        </main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
