import type { Metadata } from 'next';
import { t } from '@/lib/teks';

export const metadata: Metadata = { title: 'Tentang' };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">{t.about.title}</h1>
      <p className="mt-4 max-w-2xl text-xl text-pudar">{t.about.intro}</p>
      <h2 className="mt-12 text-2xl font-bold">{t.about.tryTitle}</h2>
      <dl className="mt-4 max-w-3xl">
        {t.about.tries.map(([role, text]) => (
          <div
            key={role}
            className="grid gap-1 border-t border-garis py-4 sm:grid-cols-[10rem_1fr]"
          >
            <dt className="font-display text-lg font-bold">{role}</dt>
            <dd className="text-lg">{text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid max-w-3xl gap-8">
        {(
          [
            [t.about.dataTitle, t.about.data],
            [t.about.scopeTitle, t.about.scope],
            [t.about.openTitle, t.about.open],
          ] as const
        ).map(([title, body]) => (
          <section key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-lg leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
