'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { newId } from '@/lib/id';
import { LIVE } from '@/lib/mode';
import { reducedMotion } from '@/lib/motion';
import { canEdit, type MaterialProblem, materialProblems } from '@/lib/rules';
import { commitChange, useReady, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import {
  type Database,
  GRADES,
  type Grade,
  type Material,
  type MaterialStatus,
  type Viewer,
  type Visibility,
} from '@/lib/types';
import { BlockEditor, newBlock } from './block-editor';
import { Blocks } from './blocks';
import { Segmented } from './segmented';
import { toast } from './toast';
import { Field, Loading, Notice } from './ui';

/** stored: materi lengkap dari server. Di pratinjau, isinya sudah ada di store. */
export function EditorPage({ stored }: { stored?: Material | null }) {
  const { db, viewer } = useStore();
  const ready = useReady();
  const id = useSearchParams().get('id');
  if (!ready) return <Loading />;

  const existing = LIVE
    ? (stored ?? undefined)
    : id
      ? db.materials.find((m) => m.id === id)
      : undefined;
  if (id && (!existing || !canEdit(existing, viewer))) {
    return <Notice title={t.material.lockedTitle} body={t.material.locked} />;
  }
  if (!id && viewer.role !== 'guru') {
    return <Notice title={t.teacher.only} body={t.teacher.onlyHelp} />;
  }
  if (db.subjects.length === 0) {
    return <Notice title={t.editor.create} body={t.teacher.noSubject} />;
  }
  return <Editor key={id ?? 'baru'} db={db} viewer={viewer} existing={existing} />;
}

function blank(db: Database, viewer: Viewer): Material {
  const last = db.materials.find((m) => m.teacherId === viewer.user?.id);
  return {
    id: newId(),
    title: '',
    summary: '',
    grade: last?.grade ?? 7,
    subjectId: last?.subjectId ?? db.subjects[0]?.id ?? '',
    teacherId: viewer.user?.id ?? '',
    visibility: 'publik',
    classIds: [],
    status: 'draf',
    updatedAt: '',
    blocks: [newBlock('teks')],
  };
}

function Editor({
  db,
  viewer,
  existing,
}: {
  db: Database;
  viewer: Viewer;
  existing: Material | undefined;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Material>(() => existing ?? blank(db, viewer));
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<MaterialProblem[]>([]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = (patch: Partial<Material>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };

  const save = async (status: MaterialStatus) => {
    const next = {
      ...draft,
      status,
      title: draft.title.trim(),
      updatedAt: new Date().toISOString(),
    };
    const found = materialProblems(next);
    setProblems(found);
    if (found.length > 0) {
      setPreview(false);
      // Bawa penulis ke bagian pertama yang perlu dilengkapi.
      requestAnimationFrame(() => {
        const target = document.querySelector('[data-problem], [aria-invalid="true"]');
        target?.scrollIntoView({
          block: 'center',
          behavior: reducedMotion() ? 'auto' : 'smooth',
        });
      });
      return;
    }
    setBusy(true);
    const problem = await commitChange({ type: 'simpanMateri', material: next });
    setBusy(false);
    if (problem) return toast(problem);
    setDirty(false);
    toast(status === 'terbit' ? t.editor.published : t.editor.saved, t.status[status]);
    router.push(
      status === 'terbit' ? `/materi/${next.id}` : viewer.role === 'admin' ? '/admin' : '/guru',
    );
  };

  const classes = db.classes.filter((c) => c.grade === draft.grade);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">{existing ? t.editor.edit : t.editor.create}</h1>
        <div className="rounded-md border border-tinta/40 p-1">
          <Segmented
            label={t.editor.content}
            options={[
              { value: 'tulis', label: t.editor.write },
              { value: 'hasil', label: t.editor.preview },
            ]}
            value={preview ? 'hasil' : 'tulis'}
            onChange={(value) => setPreview(value === 'hasil')}
            buttonClass="min-h-10 px-4 aria-pressed:text-white"
            markerClass="bg-tinta"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {preview ? (
          <div className="min-w-0 max-w-2xl animate-muncul">
            <h2 className="text-4xl font-bold">{draft.title || t.editor.title}</h2>
            <p className="mt-3 mb-8 text-xl text-pudar">{draft.summary}</p>
            <Blocks blocks={draft.blocks} />
          </div>
        ) : (
          <div className="min-w-0 space-y-6">
            <Field
              label={t.editor.title}
              error={
                problems.includes('judul') && !draft.title.trim() ? t.editor.problem.judul : null
              }
            >
              {(props) => (
                <input
                  {...props}
                  className="input font-display text-xl font-bold"
                  value={draft.title}
                  maxLength={120}
                  onChange={(e) => change({ title: e.target.value })}
                />
              )}
            </Field>
            <Field label={t.editor.summary} help={t.editor.summaryHelp}>
              {(props) => (
                <textarea
                  {...props}
                  className="input"
                  rows={2}
                  maxLength={200}
                  value={draft.summary}
                  onChange={(e) => change({ summary: e.target.value })}
                />
              )}
            </Field>
            <section>
              <h2 className="text-2xl font-bold">{t.editor.content}</h2>
              <p className="mt-1 mb-4 text-pudar">{t.editor.contentHelp}</p>
              <BlockEditor
                blocks={draft.blocks}
                showProblems={problems.includes('blok')}
                onChange={(update) => {
                  setDraft((d) => ({ ...d, blocks: update(d.blocks) }));
                  setDirty(true);
                }}
              />
            </section>
          </div>
        )}

        <aside className="space-y-6 self-start rounded-lg bg-kertas p-5 lg:sticky lg:top-4">
          <Field label={t.editor.subject}>
            {(props) => (
              <select
                {...props}
                className="input"
                value={draft.subjectId}
                onChange={(e) => change({ subjectId: e.target.value })}
              >
                {db.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t.editor.grade}>
            {(props) => (
              <select
                {...props}
                className="input"
                value={draft.grade}
                onChange={(e) => change({ grade: Number(e.target.value) as Grade, classIds: [] })}
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {t.grade(g)} {t.school(g)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <fieldset>
            <legend className="mb-2 font-semibold">{t.editor.visibility}</legend>
            {(['publik', 'siswa', 'kelas'] satisfies Visibility[]).map((v) => (
              <label key={v} className="flex cursor-pointer gap-3 py-1.5">
                <input
                  type="radio"
                  name="akses"
                  className="mt-1 size-5 shrink-0 accent-pulpen"
                  checked={draft.visibility === v}
                  onChange={() => change({ visibility: v, classIds: [] })}
                />
                <span>
                  <span className="font-semibold">{t.visibility[v]}</span>
                  <span className="block text-sm text-pudar">{t.visibilityHelp[v]}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {draft.visibility === 'kelas' && (
            <fieldset>
              <legend className="mb-1 font-semibold">{t.editor.classes}</legend>
              {classes.length === 0 && <p className="text-pudar">{t.editor.noClasses}</p>}
              {classes.map((c) => (
                <label key={c.id} className="flex min-h-10 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-5 accent-pulpen"
                    checked={draft.classIds.includes(c.id)}
                    onChange={(e) =>
                      change({
                        classIds: e.target.checked
                          ? [...draft.classIds, c.id]
                          : draft.classIds.filter((id) => id !== c.id),
                      })
                    }
                  />
                  {c.name}
                </label>
              ))}
            </fieldset>
          )}
          <div className="space-y-3">
            {problems.length > 0 && (
              <ul role="alert" className="space-y-1 font-semibold text-galat">
                {problems.map((p) => (
                  <li key={p}>{t.editor.problem[p]}</li>
                ))}
              </ul>
            )}
            {dirty && <p className="text-sm text-pudar">{t.editor.unsaved}</p>}
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={busy}
              onClick={() => save('terbit')}
            >
              {t.editor.publish}
            </button>
            <button
              type="button"
              className="btn btn-plain w-full"
              disabled={busy}
              onClick={() => save('draf')}
            >
              {t.editor.saveDraft}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
