'use client';

import { FileText, Image as ImageIcon, Link2, Lock, Play } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { useListMotion } from '@/lib/motion';
import { useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { BlockType, Material } from '@/lib/types';
import { GradeTag } from './ui';

const ICONS = { teks: FileText, gambar: ImageIcon, youtube: Play, tautan: Link2 };

export function MaterialList({ materials }: { materials: Material[] }) {
  const { db } = useStore();
  const list = useListMotion<HTMLUListElement>(materials.map((m) => m.id));
  return (
    <ul ref={list} className="relative mt-6 border-b border-garis">
      {materials.map((material) => {
        const subject = db.subjects.find((s) => s.id === material.subjectId);
        const teacher = db.users.find((u) => u.id === material.teacherId);
        const types = [...new Set(material.blocks.map((b) => b.type))] as BlockType[];
        return (
          <li
            key={material.id}
            data-flip={material.id}
            className="group relative grid gap-x-8 gap-y-2 border-t border-garis py-5 pl-5 hover:bg-kertas sm:grid-cols-[1fr_13rem]"
          >
            <span
              aria-hidden
              className="absolute inset-y-3 left-0 w-1.5 origin-left rounded-sm transition-transform duration-200 ease-geser group-hover:scale-x-200"
              style={{ backgroundColor: subject?.color }}
            />
            <div className="min-w-0">
              <h2 className="text-xl font-bold">
                <Link
                  href={`/materi/${material.id}`}
                  className="underline-offset-4 after:absolute after:inset-0 hover:underline"
                >
                  {material.title}
                </Link>
              </h2>
              <p className="mt-1 max-w-[65ch] text-pudar">{material.summary}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <GradeTag grade={material.grade} />
                <span className="font-semibold">{subject?.name}</span>
                <span>{teacher?.name ?? t.material.unknownTeacher}</span>
                {material.visibility !== 'publik' && (
                  <span className="inline-flex items-center gap-1">
                    <Lock aria-hidden size={14} />
                    {t.visibility[material.visibility]}
                  </span>
                )}
              </p>
            </div>
            <div className="text-sm sm:text-right">
              <p className="text-pudar">{formatDate(material.updatedAt)}</p>
              <ul className="mt-2 flex gap-3 sm:justify-end">
                {types.map((type) => {
                  const Icon = ICONS[type];
                  return (
                    <li key={type} title={t.block[type]}>
                      <Icon aria-hidden size={20} />
                      <span className="sr-only">{t.block[type]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
