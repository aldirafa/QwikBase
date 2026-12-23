import type { Metadata } from 'next';
import { MaterialPage } from '@/components/material-page';
import { seed } from '@/lib/seed';

type Props = PageProps<'/materi/[id]'>;

export function generateStaticParams() {
  return seed.materials.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const material = seed.materials.find((m) => m.id === id);
  // Judul materi terbatas tidak boleh bocor lewat metadata.
  if (material?.status !== 'terbit' || material.visibility !== 'publik') return { title: 'Materi' };
  return { title: material.title, description: material.summary };
}

export default async function Page({ params }: Props) {
  return <MaterialPage id={(await params).id} />;
}
