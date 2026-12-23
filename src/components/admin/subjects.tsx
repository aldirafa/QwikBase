'use client';

import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { textOn } from '@/lib/format';
import { newId } from '@/lib/id';
import { materialsOfSubject } from '@/lib/rules';
import { SUBJECT_COLORS } from '@/lib/seed/people';
import { t } from '@/lib/teks';
import type { Database, Subject } from '@/lib/types';
import { Field } from '../ui';
import { FormDialog, RowActions, Table, useDelete } from './parts';

export function SubjectPanel({ db }: { db: Database }) {
  const [editing, setEditing] = useState<Subject | null>(null);
  const { request, dialog } = useDelete();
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
                  onDelete={() => request(s.name, { type: 'hapusMapel', id: s.id })}
                />
              </td>
            </tr>
          );
        })}
      </Table>
      {editing && <SubjectForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {dialog}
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
  return (
    <FormDialog
      title={
        db.subjects.some((s) => s.id === initial.id) ? t.admin.editSubject : t.admin.addSubject
      }
      change={() => ({ type: 'simpanMapel', item: { ...item, name: item.name.trim() } })}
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
