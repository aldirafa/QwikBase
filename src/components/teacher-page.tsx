'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useReady, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import { MaterialManager } from './material-manager';
import { Loading, Notice } from './ui';

export function TeacherPage() {
  const { db, viewer } = useStore();
  const ready = useReady();
  if (!ready) return <Loading />;
  if (viewer.role !== 'guru') return <Notice title={t.teacher.only} body={t.teacher.onlyHelp} />;
  const mine = db.materials.filter((m) => m.teacherId === viewer.user?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">{t.teacher.title}</h1>
          <p className="mt-2 text-lg text-pudar">{t.teacher.intro}</p>
        </div>
        <Link href="/guru/tulis" className="btn btn-primary">
          <Plus aria-hidden size={20} />
          {t.teacher.write}
        </Link>
      </div>
      {mine.length > 0 ? (
        <MaterialManager materials={mine} />
      ) : (
        <div className="py-16">
          <h2 className="text-2xl font-bold">{t.teacher.empty}</h2>
          <p className="mt-2 text-lg text-pudar">{t.teacher.emptyHelp}</p>
        </div>
      )}
    </div>
  );
}
