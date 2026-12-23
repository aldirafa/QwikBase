import type { Metadata } from 'next';
import { MaterialPage } from '@/components/material-page';
import { LIVE } from '@/lib/mode';
import { seed } from '@/lib/seed';
import { getMaterial } from '@/server/session';

type Props = PageProps<'/materi/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const material = LIVE ? await getMaterial(id) : seed.materials.find((m) => m.id === id);
  // Judul materi terbatas tidak boleh bocor lewat metadata.
  if (material?.status !== 'terbit' || material.visibility !== 'publik') return { title: 'Materi' };
  return { title: material.title, description: material.summary };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <MaterialPage id={id} stored={LIVE ? await getMaterial(id) : undefined} />;
}
