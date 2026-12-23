'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { textOn } from '@/lib/format';
import { LIVE } from '@/lib/mode';
import { type Filters, findMaterials } from '@/lib/rules';
import { useReady, useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import { GRADES, type Subject } from '@/lib/types';
import { searchMaterials } from '@/server/actions';
import { MaterialList } from './material-list';
import { Loading } from './ui';

const PARAMS = { query: 'cari', grade: 'jenjang', subjectId: 'mapel', teacherId: 'guru' } as const;
const EMPTY: Filters = { query: '', grade: '', subjectId: '', teacherId: '' };

export function Library() {
  const { db, viewer, hidden } = useStore();
  const ready = useReady();
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => ({
    query: params.get(PARAMS.query) ?? '',
    grade: params.get(PARAMS.grade) ?? '',
    subjectId: params.get(PARAMS.subjectId) ?? '',
    teacherId: params.get(PARAMS.teacherId) ?? '',
  }));
  const foundIds = useContentSearch(filters.query);
  if (!ready) return <Loading />;

  const apply = (next: Filters) => {
    setFilters(next);
    const search = new URLSearchParams();
    for (const key of Object.keys(PARAMS) as (keyof Filters)[]) {
      if (next[key]) search.set(PARAMS[key], next[key]);
    }
    // Filter ikut di alamat supaya bisa dibagikan dan tetap ada saat kembali dari materi.
    window.history.replaceState(null, '', search.size ? `/?${search}` : '/');
  };

  const results = findMaterials(db, viewer, filters, foundIds);
  const onShelf = findMaterials(db, viewer, { ...filters, subjectId: '' }, foundIds);
  const everything = findMaterials(db, viewer, EMPTY);
  const teachers = db.users.filter(
    (u) => u.role === 'guru' && everything.some((m) => m.teacherId === u.id),
  );
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <section className="on-dark bg-papan text-white">
        <div className="mx-auto grid max-w-6xl gap-x-12 px-4 pt-8 sm:px-6 lg:grid-cols-[21rem_1fr] lg:pt-12">
          <div className="pb-8 lg:pb-12">
            <h1 className="text-4xl leading-[1.05] font-bold sm:text-5xl">{t.shelf.title}</h1>
            <p className="mt-3 text-lg text-white/85">{t.shelf.intro}</p>
            <label htmlFor="cari" className="mt-6 mb-1 block font-semibold">
              {t.shelf.search}
            </label>
            <div className="relative">
              <Search aria-hidden className="absolute top-3 left-3 text-pudar" />
              <input
                id="cari"
                type="search"
                value={filters.query}
                onChange={(e) => apply({ ...filters, query: e.target.value })}
                placeholder={t.shelf.placeholder}
                className="input min-h-12 pl-11 text-lg text-tinta placeholder:text-pudar"
              />
            </div>
          </div>
          <Shelf
            subjects={db.subjects}
            count={(id) => onShelf.filter((m) => m.subjectId === id).length}
            total={(id) => everything.filter((m) => m.subjectId === id).length}
            selected={filters.subjectId}
            onSelect={(subjectId) => apply({ ...filters, subjectId })}
          />
        </div>
        <div className="h-4 border-t-4 border-[#d9a566] bg-[#a8713a]" />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6" aria-label={t.nav.shelf}>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="jenjang" className="mb-1 block font-semibold">
              {t.shelf.grade}
            </label>
            <select
              id="jenjang"
              className="input"
              value={filters.grade}
              onChange={(e) => apply({ ...filters, grade: e.target.value })}
            >
              <option value="">{t.shelf.allGrades}</option>
              {GRADES.map((grade) => (
                <option key={grade} value={grade}>
                  {t.grade(grade)} {t.school(grade)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="guru" className="mb-1 block font-semibold">
              {t.shelf.teacher}
            </label>
            <select
              id="guru"
              className="input"
              value={filters.teacherId}
              onChange={(e) => apply({ ...filters, teacherId: e.target.value })}
            >
              <option value="">{t.shelf.allTeachers}</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
          </div>
          {filtered && (
            <button type="button" className="btn btn-plain" onClick={() => apply(EMPTY)}>
              {t.shelf.clear}
            </button>
          )}
          <p role="status" className="py-2.5 font-semibold sm:ml-auto">
            {t.shelf.count(results.length)}
          </p>
        </div>
        {results.length > 0 ? (
          <MaterialList materials={results} />
        ) : (
          <div className="animate-muncul py-16">
            <h2 className="text-2xl font-bold">{t.shelf.empty}</h2>
            <p className="mt-2 text-lg text-pudar">{t.shelf.emptyHelp}</p>
          </div>
        )}
        {hidden > 0 && (
          <p className="mt-6 rounded-md bg-kertas px-5 py-4">
            {t.shelf.guestNote(hidden)}
            {LIVE && (
              <>
                {' '}
                <Link href="/masuk" className="link">
                  {t.account.signIn}
                </Link>
              </>
            )}
          </p>
        )}
      </section>
    </>
  );
}

/** Di produksi, isi materi dicari server karena tidak ikut dikirim ke daftar. */
function useContentSearch(query: string): string[] {
  const [found, setFound] = useState<{ query: string; ids: string[] }>({ query: '', ids: [] });
  useEffect(() => {
    if (!LIVE || !query.trim()) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const ids = await searchMaterials(query);
        if (!cancelled) setFound({ query, ids });
      } catch {
        // Hasil dari judul dan ringkasan tetap tampil.
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);
  return found.query === query ? found.ids : [];
}

interface ShelfProps {
  subjects: Subject[];
  count: (id: string) => number;
  total: (id: string) => number;
  selected: string;
  onSelect: (id: string) => void;
}

let arranged = false;

/** Tebal buku mengikuti jumlah materi. Buku tanpa hasil diredupkan. */
function Shelf({ subjects, count, total, selected, onSelect }: ShelfProps) {
  // Rak hanya ditata sekali per kunjungan, bukan setiap kembali dari materi.
  const [arrange] = useState(() => !arranged);
  useEffect(() => {
    arranged = true;
  }, []);

  return (
    <div className="-mx-4 min-w-0 self-end overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      <fieldset aria-label={t.shelf.books} className="flex w-max items-end gap-1 pt-8 lg:ml-auto">
        {subjects.map((subject, index) => {
          const matches = count(subject.id);
          const active = selected === subject.id;
          return (
            <button
              key={subject.id}
              type="button"
              aria-pressed={active}
              aria-label={t.shelf.book(subject.name, matches)}
              onClick={() => onSelect(active ? '' : subject.id)}
              style={{
                backgroundColor: subject.color,
                color: textOn(subject.color),
                width: 46 + Math.min(total(subject.id), 8) * 7,
                height: 248 + ((index * 37) % 5) * 14,
                animationDelay: arrange ? `${index * 45}ms` : undefined,
              }}
              className={`relative flex shrink-0 flex-col items-center justify-between rounded-t-sm pt-4 pb-3 transition duration-300 ease-geser focus-visible:-outline-offset-4 ${
                active ? '-translate-y-6 ring-4 ring-stabilo ring-inset' : 'hover:-translate-y-2'
              } ${matches === 0 && !active ? 'opacity-45' : ''} ${arrange ? 'animate-taruh' : ''}`}
            >
              <span className="min-h-0 rotate-180 overflow-hidden font-display text-xl leading-tight font-bold text-ellipsis whitespace-nowrap [writing-mode:vertical-rl]">
                {subject.name}
              </span>
              <span className="w-full border-t-2 border-current/40 pt-2 text-center font-semibold tabular-nums">
                {matches}
              </span>
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}
