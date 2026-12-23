import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import '@fontsource-variable/gabarito/index.css';
import 'katex/dist/katex.min.css';
import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { FirstPasswordPage } from '@/components/account';
import { Footer, Header, PreviewBar } from '@/components/chrome';
import { LiveStore } from '@/components/live-store';
import { Toaster } from '@/components/toast';
import { LIVE } from '@/lib/mode';
import { t } from '@/lib/teks';
import { getPageData } from '@/server/session';

const DESCRIPTION = 'Tempat guru membagikan materi dan siswa menemukannya lagi.';

export async function generateMetadata(): Promise<Metadata> {
  const name = LIVE ? (await getPageData()).db.school.name : 'QwikBase';
  return {
    title: {
      default: LIVE ? `Materi ${name}` : 'QwikBase, knowledge base untuk sekolah',
      template: `%s | ${name}`,
    },
    icons: '/icon.svg',
    description: LIVE ? DESCRIPTION : `Pratinjau QwikBase. ${DESCRIPTION} Sumber terbuka.`,
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  if (!LIVE) return <Frame>{children}</Frame>;
  const { session, db, hidden } = await getPageData();
  return (
    <LiveStore value={{ db, viewer: { role: session.role, user: session.user }, hidden }}>
      <Frame>{session.mustChangePassword ? <FirstPasswordPage /> : children}</Frame>
    </LiveStore>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#isi"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
        >
          {t.nav.skip}
        </a>
        {!LIVE && <PreviewBar />}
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
