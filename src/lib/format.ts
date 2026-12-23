const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

/** Hitam atau putih, mana yang lebih terbaca di atas warna sampul (WCAG). */
export function textOn(hex: string): '#ffffff' | '#14231d' {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= 4.5 ? '#ffffff' : '#14231d';
}

/** Rumus $$...$$ yang ditulis satu baris dijadikan blok sendiri, sesuai harapan penulis. */
export const expandMath = (markdown: string) =>
  markdown.replace(/^[ \t]*\$\$(.+?)\$\$[ \t]*$/gm, (_, formula) => `\n$$\n${formula}\n$$\n`);
