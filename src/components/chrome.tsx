'use client';

import { RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { resetPreview, setRole, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { ViewerRole } from '@/lib/types';
import { toast } from './toast';
import { Confirm } from './ui';

const ROLES: ViewerRole[] = ['pengunjung', 'siswa', 'guru', 'admin'];
const HOME: Record<ViewerRole, string> = {
  pengunjung: '/',
  siswa: '/',
  guru: '/guru',
  admin: '/admin',
};

/** Hanya ada di pratinjau. Versi produksi memakai login. */
export function PreviewBar() {
  const { viewer } = useStore();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="on-dark bg-tinta text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 py-1 sm:px-6">
        <p id="peran" className="w-full pt-1 text-sm sm:w-auto sm:pt-0">
          {t.preview.label}
        </p>
        <fieldset aria-labelledby="peran" className="-ml-2.5 flex sm:ml-0">
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              aria-pressed={viewer.role === role}
              onClick={() => {
                if (!setRole(role)) return toast(t.common.storageFull);
                router.push(HOME[role]);
              }}
              className="min-h-11 rounded-sm px-2.5 text-sm font-semibold hover:underline aria-pressed:bg-stabilo aria-pressed:text-tinta sm:px-3"
            >
              {t.role[role]}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label={t.preview.reset}
          className="ml-auto inline-flex min-h-11 items-center gap-2 text-sm hover:underline"
        >
          <RotateCcw aria-hidden size={16} />
          <span className="hidden sm:inline">{t.preview.reset}</span>
        </button>
      </div>
      {confirming && (
        <Confirm
          title={t.preview.resetTitle}
          body={t.preview.resetBody}
          action={t.preview.reset}
          onClose={() => setConfirming(false)}
          onConfirm={() => {
            toast(resetPreview() ? t.preview.resetDone : t.common.storageFull);
            setConfirming(false);
            router.push(HOME[viewer.role]);
          }}
        />
      )}
    </div>
  );
}

export function Header() {
  const { db, viewer } = useStore();
  const pathname = usePathname();
  const links = [
    { href: '/', label: t.nav.shelf },
    ...(viewer.role === 'guru' ? [{ href: '/guru', label: t.nav.mine }] : []),
    ...(viewer.role === 'admin' ? [{ href: '/admin', label: t.nav.admin }] : []),
    { href: '/tentang', label: t.nav.about },
  ];
  return (
    <header className="on-dark bg-papan text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <img
            src="/icon.svg"
            alt=""
            width={36}
            height={36}
            className="rounded-md ring-1 ring-white/30"
          />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-lg font-bold">{db.school.name}</span>
            <span className="block truncate text-sm text-white/80">{db.school.tagline}</span>
          </span>
        </Link>
        <nav aria-label={t.nav.label} className="-mx-3 flex sm:ml-auto">
          {links.map(({ href, label }) => {
            const active = pathname === href || (href === '/guru' && pathname.startsWith('/guru/'));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className="flex min-h-11 items-center px-3 font-semibold decoration-stabilo decoration-4 underline-offset-8 hover:underline aria-[current]:underline"
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <p className="hidden text-sm text-white/80 md:block">
          {viewer.user ? t.nav.signedInAs(viewer.user.name) : t.nav.guest}
        </p>
      </div>
    </header>
  );
}

export function Footer() {
  const { db } = useStore();
  return (
    <footer className="mt-16 bg-kertas">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-3 px-4 py-8 text-sm sm:px-6">
        <p>
          {db.school.name}
          <br />
          <span className="text-pudar">{db.school.address}</span>
        </p>
        <p className="max-w-md">
          {t.footer.made}{' '}
          {/* AGPL pasal 13: pengguna harus bisa mendapatkan kode sumber versi yang berjalan. */}
          <a
            className="link"
            href={process.env.NEXT_PUBLIC_SOURCE_URL ?? 'https://github.com/aldirafa/QwikBase'}
          >
            {t.footer.source}
          </a>
        </p>
      </div>
    </footer>
  );
}
