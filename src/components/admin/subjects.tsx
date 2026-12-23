'use client';

import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { textOn } from '@/lib/format';
import { materialsOfSubject } from '@/lib/rules';
import { SUBJECT_COLORS } from '@/lib/seed/people';
import { newId, upsert } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Database, Subject } from '@/lib/types';
import { toast } from '../toast';
import { Confirm, Field } from '../ui';
import { FormDialog, RowActions, sameName, Table } from './parts';
import { save } from './save';

export function SubjectPanel({ db }: { db: Database }) {
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  return (
    <>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setEditing({ id: newId(), name: '', color: SUBJECT_COLORS[0] ?? '#1b4838' })}
      >
        <Plus aria-hidden size={20} />
        {t.admin.addSubject}
      </button>
      <Table columns={[t.admin.subjectName, t.admin.materials]}>
        {db.subjects.map((s) => {
          const used = materialsOfSubject(db, s.id);
          return (
            <tr key={s.id}>
              <td className="font-semibold">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="h-8 w-3 rounded-sm"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </span>
              </td>
              <td className="tabular-nums">{used}</td>
              <td>
                <RowActions
                  name={s.name}
                  onEdit={() => setEditing(s)}
                  onDelete={() => (used > 0 ? toast(t.admin.subjectInUse(used)) : setDeleting(s))}
                />
              </td>
            </tr>
          );
        })}
      </Table>
      {editing && <SubjectForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          title={t.admin.deleteTitle(deleting.name)}
          body={t.admin.deleteBody}
          action={t.common.remove}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            save(
              (d) => ({ ...d, subjects: d.subjects.filter((s) => s.id !== deleting.id) }),
              t.admin.deleted,
            );
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}

function SubjectForm({
  db,
  initial,
  onClose,
}: {
  db: Database;
  initial: Subject;
  onClose: () => void;
}) {
  const [item, setItem] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    if (db.subjects.some((s) => s.id !== item.id && sameName(s.name, item.name))) {
      return setError(t.admin.nameTaken);
    }
    const next = { ...item, name: item.name.trim() };
    if (save((d) => ({ ...d, subjects: upsert(d.subjects, next) }))) onClose();
  };
  return (
    <FormDialog
      title={
        db.subjects.some((s) => s.id === initial.id) ? t.admin.editSubject : t.admin.addSubject
      }
      error={error}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label={t.admin.subjectName}>
        {(props) => (
          <input
            {...props}
            className="input"
            required
            pattern=".*\S.*"
            maxLength={30}
            value={item.name}
            onChange={(e) => setItem({ ...item, name: e.target.value })}
          />
        )}
      </Field>
      <fieldset>
        <legend className="mb-2 font-semibold">{t.admin.color}</legend>
        <div className="flex flex-wrap gap-2">
          {SUBJECT_COLORS.map((color, index) => (
            <label
              key={color}
              className="flex h-14 w-10 cursor-pointer items-center justify-center rounded-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-pulpen"
              style={{ backgroundColor: color, color: textOn(color) }}
            >
              <input
                type="radio"
                name="warna"
                className="sr-only"
                aria-label={t.admin.colorOption(index + 1)}
                checked={item.color === color}
                onChange={() => setItem({ ...item, color })}
              />
              {item.color === color && <Check aria-hidden />}
            </label>
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}
