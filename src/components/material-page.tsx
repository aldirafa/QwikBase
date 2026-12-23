'use client';

import { Check, Copy, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatDate, textOn } from '@/lib/format';
import { LIVE } from '@/lib/mode';
import { canEdit, canView, findMaterials } from '@/lib/rules';
import { useReady, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Material } from '@/lib/types';
import { Blocks } from './blocks';
import { toast } from './toast';
import { GradeTag, Loading, Notice } from './ui';

/** stored: materi lengkap dari server. Di pratinjau, isinya sudah ada di store. */
export function MaterialPage({ id, stored }: { id: string; stored?: Material | null }) {
  const { db, viewer } = useStore();
  const ready = useReady();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  if (!ready) return <Loading />;

  const material = LIVE ? stored : db.materials.find((m) => m.id === id);
  if (!material || !canView(material, viewer)) {
    return <Notice title={t.material.lockedTitle} body={t.material.locked} />;
  }
  const subject = db.subjects.find((s) => s.id === material.subjectId);
  const teacher = db.users.find((u) => u.id === material.teacherId);
  const color = subject?.color ?? '#1b4838';
  const related = findMaterials(db, viewer, {
    query: '',
    grade: '',
    teacherId: '',
    subjectId: material.subjectId,
  })
    .filter((m) => m.id !== id)
    .slice(0, 5);
  const classNames = db.classes
    .filter((c) => material.classIds.includes(c.id))
    .map((c) => c.name)
    .join(', ');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast(t.material.copied);
    } catch {
      toast(t.material.copyFailed);
    }
  };

  return (
    <article>
      <header
        key={id}
        className="animate-sampul"
        style={{ backgroundColor: color, color: textOn(color) }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href={`/?mapel=${material.subjectId}`}
            className="text-lg font-semibold underline underline-offset-4"
          >
            {subject?.name}
          </Link>
          <h1 className="mt-2 max-w-4xl text-4xl leading-[1.08] font-bold sm:text-5xl">
            {material.title}
          </h1>
          <p className="mt-4 max-w-[60ch] text-lg sm:text-xl">{material.summary}</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,42rem)_1fr]">
        <div className="min-w-0">
          {material.status === 'draf' && (
            <p className="mb-8 rounded-md bg-stabilo px-5 py-3 font-semibold">
              {t.material.draftNote}
            </p>
          )}
          <Blocks blocks={material.blocks} />
        </div>
        <aside className="space-y-8">
          <div className="space-y-4">
            <GradeTag grade={material.grade} />
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-pudar">{t.material.teacher}</dt>
                <dd className="font-semibold">{teacher?.name ?? t.material.unknownTeacher}</dd>
              </div>
              <div>
                <dt className="text-sm text-pudar">{t.material.access}</dt>
                <dd className="font-semibold">
                  {material.visibility === 'kelas'
                    ? t.grade(classNames)
                    : t.visibility[material.visibility]}
                </dd>
              </div>
            </dl>
            <p className="text-sm text-pudar">
              {t.material.updated(formatDate(material.updatedAt))}
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-plain" onClick={copy}>
                {copied ? (
                  <Check aria-hidden size={18} className="animate-stempel" />
                ) : (
                  <Copy aria-hidden size={18} />
                )}
                {t.material.copy}
              </button>
              {canEdit(material, viewer) && (
                <Link href={`/guru/tulis?id=${material.id}`} className="btn btn-primary">
                  <Pencil aria-hidden size={18} />
                  {t.common.edit}
                </Link>
              )}
            </div>
          </div>
          {related.length > 0 && subject && (
            <div>
              <h2 className="text-lg font-bold">{t.material.more(subject.name)}</h2>
              <ul className="mt-1">
                {related.map((m) => (
                  <li key={m.id} className="border-b border-garis">
                    <Link href={`/materi/${m.id}`} className="block py-3 hover:underline">
                      {m.title}
                      <span className="block text-sm text-pudar">{t.grade(m.grade)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
