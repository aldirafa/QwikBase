'use client';

import { GraduationCap, Plus } from 'lucide-react';
import { useState } from 'react';
import { newId } from '@/lib/id';
import { studentsOfClass } from '@/lib/rules';
import { t } from '@/lib/teks';
import { type Database, GRADES, type Grade, type SchoolClass } from '@/lib/types';
import { Field, GradeTag } from '../ui';
import { FormDialog, RowActions, Table, useDelete } from './parts';
import { PromoteClasses } from './promote';

export function ClassPanel({ db }: { db: Database }) {
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [promoting, setPromoting] = useState(false);
  const { request, dialog } = useDelete();
  const classes = [...db.classes].sort(
    (a, b) => a.grade - b.grade || a.name.localeCompare(b.name, 'id'),
  );
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditing({ id: newId(), name: '', grade: 7 })}
        >
          <Plus aria-hidden size={20} />
          {t.admin.addClass}
        </button>
        <button type="button" className="btn btn-plain" onClick={() => setPromoting(true)}>
          <GraduationCap aria-hidden size={20} />
          {t.promote.open}
        </button>
      </div>
      <Table columns={[t.admin.className, t.admin.grade, t.admin.students]}>
        {classes.map((c) => (
          <tr key={c.id}>
            <td className="font-semibold">{c.name}</td>
            <td>
              <GradeTag grade={c.grade} />
            </td>
            <td className="tabular-nums">{studentsOfClass(db, c.id)}</td>
            <td>
              <RowActions
                name={c.name}
                onEdit={() => setEditing(c)}
                onDelete={() => request(c.name, { type: 'hapusKelas', id: c.id })}
              />
            </td>
          </tr>
        ))}
      </Table>
      {editing && <ClassForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {promoting && <PromoteClasses db={db} onClose={() => setPromoting(false)} />}
      {dialog}
    </>
  );
}

function ClassForm({
  db,
  initial,
  onClose,
}: {
  db: Database;
  initial: SchoolClass;
  onClose: () => void;
}) {
  const [item, setItem] = useState(initial);
  return (
    <FormDialog
      title={db.classes.some((c) => c.id === initial.id) ? t.admin.editClass : t.admin.addClass}
      change={() => ({ type: 'simpanKelas', item: { ...item, name: item.name.trim() } })}
      onClose={onClose}
    >
      <Field label={t.admin.className}>
        {(props) => (
          <input
            {...props}
            className="input"
            required
            pattern=".*\S.*"
            maxLength={20}
            value={item.name}
            onChange={(e) => setItem({ ...item, name: e.target.value })}
          />
        )}
      </Field>
      <Field label={t.admin.grade}>
        {(props) => (
          <select
            {...props}
            className="input"
            value={item.grade}
            onChange={(e) => setItem({ ...item, grade: Number(e.target.value) as Grade })}
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {t.grade(g)} {t.school(g)}
              </option>
            ))}
          </select>
        )}
      </Field>
    </FormDialog>
  );
}
