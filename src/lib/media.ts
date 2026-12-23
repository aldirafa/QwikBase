function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

const isHost = (url: URL, domain: string) =>
  url.hostname === domain || url.hostname.endsWith(`.${domain}`);

/** Mengembalikan URL http(s) yang aman dipakai di href, atau null. */
export function safeUrl(input: string): string | null {
  return parseHttpUrl(input)?.href ?? null;
}

export function youtubeId(input: string): string | null {
  const url = parseHttpUrl(input);
  if (!url) return null;
  let id: string | null | undefined;
  if (isHost(url, 'youtu.be')) id = url.pathname.split('/')[1];
  else if (isHost(url, 'youtube.com') || isHost(url, 'youtube-nocookie.com')) {
    const [, kind, value] = url.pathname.split('/');
    id = ['embed', 'shorts', 'live'].includes(kind ?? '') ? value : url.searchParams.get('v');
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export function driveFileId(input: string): string | null {
  const url = parseHttpUrl(input);
  if (!url || !(isHost(url, 'drive.google.com') || isHost(url, 'docs.google.com'))) return null;
  const id = url.pathname.match(/\/d\/([\w-]{10,})/)?.[1] ?? url.searchParams.get('id');
  return id && /^[\w-]{10,}$/.test(id) ? id : null;
}

export type ImageSource =
  | { kind: 'img'; src: string; original: string | null }
  | { kind: 'iframe'; src: string; original: string }
  | { kind: 'link'; original: string }
  | { kind: 'invalid' };

/**
 * Menentukan cara menampilkan gambar.
 * Drive: tautan berbagi diubah ke alamat gambar (berkas harus dibagikan ke "siapa saja yang memiliki link").
 * OneDrive: hanya tautan "Sematkan" yang bisa tampil; tautan berbagi biasa dibuka di tab baru.
 */
export function imageSource(input: string): ImageSource {
  const value = input.trim();
  if (/^\/(?!\/)/.test(value) || /^data:image\/(png|jpeg|webp|gif);base64,/.test(value)) {
    return { kind: 'img', src: value, original: null };
  }
  const url = parseHttpUrl(value);
  if (!url) return { kind: 'invalid' };
  const driveId = driveFileId(value);
  if (driveId) {
    return {
      kind: 'img',
      src: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      original: url.href,
    };
  }
  if (isHost(url, 'onedrive.live.com') && url.pathname.startsWith('/embed')) {
    return { kind: 'iframe', src: url.href, original: url.href };
  }
  if (['onedrive.live.com', '1drv.ms', 'sharepoint.com'].some((host) => isHost(url, host))) {
    return { kind: 'link', original: url.href };
  }
  return { kind: 'img', src: url.href, original: url.href };
}

export function linkSource(input: string): string {
  const url = parseHttpUrl(input);
  if (!url) return '';
  if (isHost(url, 'drive.google.com')) return 'Google Drive';
  if (isHost(url, 'docs.google.com')) return 'Google Docs';
  if (['onedrive.live.com', '1drv.ms', 'sharepoint.com'].some((host) => isHost(url, host))) {
    return 'OneDrive';
  }
  return url.hostname.replace(/^www\./, '');
}
