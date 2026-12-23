'use client';

import { Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { formatDate } from '@/lib/format';
import { useListMotion } from '@/lib/motion';
import { updateDatabase, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Material } from '@/lib/types';
import { toast } from './toast';
import { Confirm } from './ui';

/** Daftar materi dengan tombol edit dan hapus, dipakai guru dan admin. */
export function MaterialManager({
  materials,
  showTeacher = false,
}: {
  materials: Material[];
  showTeacher?: boolean;
}) {
  const { db } = useStore();
  const [deleting, setDeleting] = useState<Material | null>(null);
  const sorted = [...materials].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const list = useListMotion<HTMLUListElement>(sorted.map((m) => m.id));

  return (
    <>
      <ul ref={list} className="relative mt-6 border-b border-garis">
        {sorted.map((m) => (
          <li
            key={m.id}
            data-flip={m.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-garis py-4"
          >
            <div className="min-w-0 flex-1 basis-72">
              <Link
                href={`/materi/${m.id}`}
                className="font-display text-lg font-bold hover:underline"
              >
                {m.title}
              </Link>
              <p className="text-sm text-pudar">
                {[
                  db.subjects.find((s) => s.id === m.subjectId)?.name,
                  t.grade(m.grade),
                  showTeacher && db.users.find((u) => u.id === m.teacherId)?.name,
                  t.visibility[m.visibility],
                  formatDate(m.updatedAt),
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            <span
              className={`rounded-sm px-2 py-0.5 text-sm font-semibold ${m.status === 'draf' ? 'bg-stabilo' : 'bg-papan text-white'}`}
            >
              {t.status[m.status]}
            </span>
            <div className="flex">
              <Link
                href={`/guru/tulis?id=${m.id}`}
                className="btn-icon"
                aria-label={`${t.common.edit} ${m.title}`}
              >
                <Pencil aria-hidden size={20} />
              </Link>
              <button
                type="button"
                className="btn-icon text-galat"
                aria-label={`${t.common.remove} ${m.title}`}
                onClick={() => setDeleting(m)}
              >
                <Trash2 aria-hidden size={20} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {deleting && (
        <Confirm
          title={t.teacher.deleteTitle(deleting.title)}
          body={t.teacher.deleteBody}
          action={t.common.remove}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            const ok = updateDatabase((d) => ({
              ...d,
              materials: d.materials.filter((m) => m.id !== deleting.id),
            }));
            toast(ok ? t.teacher.deleted : t.common.storageFull);
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
