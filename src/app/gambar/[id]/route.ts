import { LIVE } from '@/lib/mode';
import { readImage } from '@/server/data';
import { getSql } from '@/server/db';
import { getSession } from '@/server/session';

export async function GET(request: Request, { params }: RouteContext<'/gambar/[id]'>) {
  const { id } = await params;
  const image = LIVE ? await readImage(getSql(), await getSession(), id) : null;
  if (!image) return new Response(null, { status: 404 });
  // Isi gambar tidak pernah berubah, tetapi hak aksesnya bisa. Jadi selalu tanya server dulu.
  const cache = { 'Cache-Control': 'private, no-cache', ETag: `"${id}"` };
  if (request.headers.get('if-none-match') === cache.ETag) {
    return new Response(null, { status: 304, headers: cache });
  }
  return new Response(new Uint8Array(image.data), {
    headers: { ...cache, 'Content-Type': image.type },
  });
}
