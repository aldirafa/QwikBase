import type { Metadata } from 'next';
import { TeacherPage } from '@/components/teacher-page';

export const metadata: Metadata = { title: 'Materi saya' };

export default function Page() {
  return <TeacherPage />;
}
