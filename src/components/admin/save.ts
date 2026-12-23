import { updateDatabase } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Database } from '@/lib/types';
import { toast } from '../toast';

export function save(change: (db: Database) => Database, message = t.admin.saved): boolean {
  const ok = updateDatabase(change);
  toast(ok ? message : t.common.storageFull);
  return ok;
}
