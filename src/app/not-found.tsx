import { Notice } from '@/components/ui';
import { t } from '@/lib/teks';

export default function NotFound() {
  return <Notice title={t.notFound.title} body={t.notFound.body} />;
}
