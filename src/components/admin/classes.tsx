'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { materialsOfClass, studentsOfClass } from '@/lib/rules';
import { newId, upsert } from '@/lib/store';
import { t } from '@/lib/teks';
import { type Database, GRADES, type Grade, type SchoolClass } from '@/lib/types';
import { toast } from '../toast';
import { Confirm, Field, GradeTag } from '../ui';
import { FormDialog, RowActions, sameName, Table } from './parts';
import { save } from './save';

export function ClassPanel({ db }: { db: Database }) {
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [deleting, setDeleting] = useState<SchoolClass | null>(null);
  const classes = [...db.classes].sort(
    (a, b) => a.grade - b.grade || a.name.localeCompare(b.name, 'id'),
  );
  return (
    <>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setEditing({ id: newId(), name: '', grade: 7 })}
      >
        <Plus aria-hidden size={20} />
        {t.admin.addClass}
      </button>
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
                onDelete={() =>
                  studentsOfClass(db, c.id) + materialsOfClass(db, c.id) > 0
                    ? toast(t.admin.classInUse)
                    : setDeleting(c)
                }
              />
            </td>
          </tr>
        ))}
      </Table>
      {editing && <ClassForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          title={t.admin.deleteTitle(deleting.name)}
          body={t.admin.deleteBody}
          action={t.common.remove}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            save(
              (d) => ({ ...d, classes: d.classes.filter((c) => c.id !== deleting.id) }),
              t.admin.deleted,
            );
            setDeleting(null);
          }}
        />
      )}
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
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    if (db.classes.some((c) => c.id !== item.id && sameName(c.name, item.name))) {
      return setError(t.admin.nameTaken);
    }
    if (item.grade !== initial.grade && materialsOfClass(db, item.id) > 0) {
      return setError(t.admin.classGradeInUse);
    }
    const next = { ...item, name: item.name.trim() };
    if (save((d) => ({ ...d, classes: upsert(d.classes, next) }))) onClose();
  };
  return (
    <FormDialog
      title={db.classes.some((c) => c.id === initial.id) ? t.admin.editClass : t.admin.addClass}
      error={error}
      onSubmit={submit}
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
