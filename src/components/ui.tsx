'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { LIVE } from '@/lib/mode';
import { useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Grade } from '@/lib/types';

export function Loading() {
  return <p className="min-h-96 px-4 py-20 text-center text-pudar">{t.common.loading}</p>;
}

export function Notice({ title, body }: { title: string; body: string }) {
  const { viewer } = useStore();
  const signIn = LIVE && !viewer.user;
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-lg text-pudar">{body}</p>
      <Link href={signIn ? '/masuk' : '/'} className="btn btn-primary mt-6">
        {signIn ? t.account.signIn : t.common.goShelf}
      </Link>
    </div>
  );
}

/** Label kelas memakai warna seragam: biru dongker untuk SMP, abu-abu untuk SMA. */
export function GradeTag({ grade }: { grade: Grade }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-sm font-semibold text-white ${grade <= 9 ? 'bg-[#1c2f5c]' : 'bg-[#5b6472]'}`}
    >
      {t.grade(grade)} {t.school(grade)}
    </span>
  );
}

interface FieldProps {
  label: string;
  help?: string;
  error?: string | null;
  children: (props: {
    id: string;
    'aria-describedby': string | undefined;
    'aria-invalid': boolean | undefined;
  }) => ReactNode;
}

export function Field({ label, help, error, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-describedby': help || error ? noteId : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {(help || error) && (
        <p
          id={noteId}
          className={`mt-1 text-sm ${error ? 'font-semibold text-galat' : 'text-pudar'}`}
        >
          {error || help}
        </p>
      )}
    </div>
  );
}

export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg bg-white p-6 text-tinta"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-2xl font-bold">
          {title}
        </h2>
        <button
          type="button"
          className="btn-icon -mt-1.5 -mr-2"
          onClick={onClose}
          aria-label={t.common.close}
        >
          <X aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Confirm({
  title,
  body,
  action,
  onConfirm,
  onClose,
}: {
  title: string;
  body: string;
  action: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{body}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn btn-plain" onClick={onClose}>
          {t.common.cancel}
        </button>
        <button type="button" className="btn btn-danger" disabled={busy} onClick={confirm}>
          {action}
        </button>
      </div>
    </Dialog>
  );
}
