'use client';

import { Download, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { NewStudent } from '@/lib/changes';
import { commitChange } from '@/lib/store';
import { accountsCsv, parseStudents } from '@/lib/students';
import { t } from '@/lib/teks';
import type { Database } from '@/lib/types';
import { Dialog, Field } from '../ui';

/** Dikirim bertahap karena server menghitung hash kata sandi satu per satu. */
const BATCH = 50;

export function ImportStudents({ db, onClose }: { db: Database; onClose: () => void }) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState<NewStudent[]>([]);
  const [status, setStatus] = useState<'isi' | 'proses' | 'selesai'>('isi');
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  // Data awal dikunci: selama impor, db ikut berubah dan akan dianggap ganda.
  const [before] = useState(db);
  const { students, errors } = useMemo(() => parseStudents(text, before), [text, before]);

  const run = async () => {
    setStatus('proses');
    const done: NewStudent[] = [];
    for (let i = 0; i < students.length; i += BATCH) {
      const batch = students.slice(i, i + BATCH);
      const problem = await commitChange({ type: 'imporSiswa', students: batch });
      if (problem) {
        setError(problem);
        break;
      }
      done.push(...batch);
      setSaved([...done]);
    }
    setStatus(done.length > 0 ? 'selesai' : 'isi');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([accountsCsv(saved, before.classes)]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'akun-siswa.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  if (status === 'selesai') {
    return (
      <Dialog title={t.importer.doneTitle(saved.length)} onClose={onClose}>
        <div className="space-y-5">
          {error && (
            <p role="alert" className="font-semibold text-galat">
              {t.importer.partial(students.length - saved.length, error)}
            </p>
          )}
          <p>{t.importer.doneBody}</p>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-plain" onClick={onClose}>
              {t.common.close}
            </button>
            <button type="button" className="btn btn-primary" onClick={download}>
              <Download aria-hidden size={18} />
              {t.importer.download}
            </button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={t.importer.title} onClose={status === 'proses' ? () => {} : onClose}>
      <div className="space-y-5">
        <p>{t.importer.intro}</p>
        <input
          ref={file}
          type="file"
          accept=".csv,.tsv,.txt,text/csv"
          className="hidden"
          aria-label={t.importer.choose}
          onChange={async (e) => {
            const picked = e.target.files?.[0];
            e.target.value = '';
            if (picked) setText(await picked.text());
          }}
        />
        <button type="button" className="btn btn-plain" onClick={() => file.current?.click()}>
          <Upload aria-hidden size={18} />
          {t.importer.choose}
        </button>
        <Field label={t.importer.paste}>
          {(props) => (
            <textarea
              {...props}
              className="input"
              rows={6}
              placeholder={t.importer.example}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError(null);
              }}
            />
          )}
        </Field>
        <div role="status" className="font-semibold">
          {errors.length > 0 ? (
            <ul className="space-y-1 text-galat">
              {errors.slice(0, 5).map((message) => (
                <li key={message}>{message}</li>
              ))}
              {errors.length > 5 && <li>{t.importer.moreErrors(errors.length - 5)}</li>}
            </ul>
          ) : (
            students.length > 0 && <p>{t.importer.ready(students.length)}</p>
          )}
          {error && <p className="text-galat">{error}</p>}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="btn btn-plain"
            disabled={status === 'proses'}
            onClick={onClose}
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={status === 'proses' || students.length === 0 || errors.length > 0}
            onClick={run}
          >
            {status === 'proses'
              ? t.importer.progress(saved.length, students.length)
              : t.importer.action}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
