'use client';

import { type FormEvent, useState } from 'react';
import { commitChange, useReady, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Database } from '@/lib/types';
import { MaterialManager } from '../material-manager';
import { Segmented } from '../segmented';
import { toast } from '../toast';
import { Field, Loading, Notice } from '../ui';
import { ClassPanel } from './classes';
import { SubjectPanel } from './subjects';
import { UserPanel } from './users';

const TABS = ['pengguna', 'kelas', 'mapel', 'materi', 'sekolah'] as const;

export function AdminPage() {
  const { db, viewer } = useStore();
  const ready = useReady();
  const [tab, setTab] = useState<(typeof TABS)[number]>('pengguna');
  if (!ready) return <Loading />;
  if (viewer.role !== 'admin') return <Notice title={t.admin.only} body={t.admin.onlyHelp} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold">{t.admin.title}</h1>
      <div className="mt-6 mb-8 overflow-x-auto border-b-2 border-garis">
        <Segmented
          label={t.admin.title}
          options={TABS.map((name) => ({ value: name, label: t.admin.tabs[name] }))}
          value={tab}
          onChange={setTab}
          buttonClass="min-h-12 px-4 text-pudar hover:text-tinta focus-visible:-outline-offset-4 aria-pressed:text-white"
          markerClass="bg-tinta"
        />
      </div>
      <div key={tab} className="animate-muncul">
        {tab === 'pengguna' && <UserPanel db={db} />}
        {tab === 'kelas' && <ClassPanel db={db} />}
        {tab === 'mapel' && <SubjectPanel db={db} />}
        {tab === 'materi' && <MaterialManager materials={db.materials} showTeacher />}
        {tab === 'sekolah' && <SchoolPanel db={db} />}
      </div>
    </div>
  );
}

function SchoolPanel({ db }: { db: Database }) {
  const [school, setSchool] = useState(db.school);
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    toast((await commitChange({ type: 'simpanSekolah', school })) ?? t.admin.saved);
    setBusy(false);
  };
  const fields = [
    ['name', t.admin.schoolName, t.admin.schoolHelp],
    ['tagline', t.admin.tagline, undefined],
    ['address', t.admin.address, undefined],
  ] as const;
  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      {fields.map(([key, label, help]) => (
        <Field key={key} label={label} help={help}>
          {(props) => (
            <input
              {...props}
              className="input"
              required={key === 'name'}
              pattern={key === 'name' ? '.*\\S.*' : undefined}
              maxLength={120}
              value={school[key]}
              onChange={(e) => setSchool({ ...school, [key]: e.target.value })}
            />
          )}
        </Field>
      ))}
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {t.common.save}
      </button>
    </form>
  );
}
