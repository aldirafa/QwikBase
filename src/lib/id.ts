const randomBytes = (length: number) => crypto.getRandomValues(new Uint8Array(length));

/** crypto.randomUUID tidak tersedia di http biasa, misalnya server lokal sekolah. */
export const newId = () =>
  Array.from(randomBytes(8), (n) => n.toString(16).padStart(2, '0')).join('');

// Tanpa huruf dan angka yang mudah tertukar: i, l, o, 0, 1.
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

export function newPassword(length = 10): string {
  let password = '';
  while (password.length < length) {
    for (const n of randomBytes(length)) {
      // Sisa pembagian yang tidak rata dibuang supaya semua huruf sama peluangnya.
      if (n < 248 && password.length < length) password += LETTERS[n % LETTERS.length];
    }
  }
  return password;
}
