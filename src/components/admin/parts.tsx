'use client';

import { Pencil, Trash2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { t } from '@/lib/teks';
import { Dialog } from '../ui';

export function RowActions({
  name,
  onEdit,
  onDelete,
}: {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex justify-end">
      <button
        type="button"
        className="btn-icon"
        aria-label={`${t.common.edit} ${name}`}
        onClick={onEdit}
      >
        <Pencil aria-hidden size={20} />
      </button>
      <button
        type="button"
        className="btn-icon text-galat"
        aria-label={`${t.common.remove} ${name}`}
        onClick={onDelete}
      >
        <Trash2 aria-hidden size={20} />
      </button>
    </div>
  );
}

export function FormDialog({
  title,
  error,
  onSubmit,
  onClose,
  children,
}: {
  title: string;
  error: string | null;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        {children}
        {error && (
          <p role="alert" className="font-semibold text-galat">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn btn-plain" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button type="submit" className="btn btn-primary">
            {t.common.save}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Kepala tabel. Kolom terakhir selalu tindakan, labelnya hanya untuk pembaca layar. */
export function Table({ columns, children }: { columns: string[]; children: ReactNode }) {
  return (
    <div className="relative mt-6 overflow-x-auto">
      <table className="w-full text-left [&_td]:border-t [&_td]:border-garis [&_td]:py-1.5 [&_td]:pr-4 [&_th]:py-2 [&_th]:pr-4">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">{t.admin.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
