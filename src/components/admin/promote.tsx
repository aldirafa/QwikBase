'use client';

import { useState } from 'react';
import { GRADUATED } from '@/lib/changes';
import { studentsOfClass } from '@/lib/rules';
import { suggestMoves } from '@/lib/students';
import { t } from '@/lib/teks';
import type { Database } from '@/lib/types';
import { FormDialog } from './parts';

export function PromoteClasses({ db, onClose }: { db: Database; onClose: () => void }) {
  const [moves, setMoves] = useState(() => suggestMoves(db.classes));
  const classes = db.classes
    .filter((c) => db.users.some((u) => u.classId === c.id))
    .sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name, 'id'));
  const chosen = Object.fromEntries(
    classes.flatMap((c) => (moves[c.id] ? [[c.id, moves[c.id] ?? '']] : [])),
  );
  return (
    <FormDialog
      title={t.promote.title}
      action={t.promote.action}
      message={t.promote.done}
      change={() => ({ type: 'naikKelas', moves: chosen })}
      onClose={onClose}
    >
      <p>{t.promote.intro}</p>
      <ul>
        {classes.map((c) => (
          <li key={c.id} className="flex items-center gap-4 border-t border-garis py-2">
            <label htmlFor={`naik-${c.id}`} className="flex-1">
              <span className="font-semibold">{c.name}</span>
              <span className="block text-sm text-pudar">
                {t.promote.students(studentsOfClass(db, c.id))}
              </span>
            </label>
            <select
              id={`naik-${c.id}`}
              className="input w-44"
              value={moves[c.id] ?? ''}
              onChange={(e) => setMoves({ ...moves, [c.id]: e.target.value })}
            >
              <option value="">{t.promote.stay}</option>
              {db.classes
                .filter((to) => to.id !== c.id)
                .map((to) => (
                  <option key={to.id} value={to.id}>
                    {t.promote.to(to.name)}
                  </option>
                ))}
              <option value={GRADUATED}>{t.promote.graduate}</option>
            </select>
          </li>
        ))}
      </ul>
      <p className="font-semibold">{t.promote.warning}</p>
    </FormDialog>
  );
}
