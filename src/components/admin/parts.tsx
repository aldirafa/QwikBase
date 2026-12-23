'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { type Change, changeProblem } from '@/lib/changes';
import { commitChange, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import { toast } from '../toast';
import { Confirm, Dialog } from '../ui';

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

/** Isian yang menyimpan satu perubahan. Alasan penolakan tampil di dalam jendela. */
export function FormDialog({
  title,
  change,
  action = t.common.save,
  message = t.admin.saved,
  onClose,
  children,
}: {
  title: string;
  change: () => Change;
  action?: string;
  message?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const problem = await commitChange(change());
    setBusy(false);
    setError(problem);
    if (problem) return;
    toast(message);
    onClose();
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
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {action}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Menampilkan alasannya langsung kalau data tidak boleh dihapus. */
export function useDelete() {
  const { db, viewer } = useStore();
  const [target, setTarget] = useState<{ name: string; change: Change } | null>(null);
  const request = (name: string, change: Change) => {
    const problem = changeProblem(db, viewer, change);
    if (problem) toast(problem);
    else setTarget({ name, change });
  };
  const dialog = target && (
    <Confirm
      title={t.admin.deleteTitle(target.name)}
      body={t.admin.deleteBody}
      action={t.common.remove}
      onClose={() => setTarget(null)}
      onConfirm={async () => {
        toast((await commitChange(target.change)) ?? t.admin.deleted);
        setTarget(null);
      }}
    />
  );
  return { request, dialog };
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
