/**
 * Menyiapkan atau memperbarui database. Aman diulang.
 *   bun run setup --sekolah "SMA Contoh" --admin "Nama Admin" --akun admin
 *   bun run setup                 menjalankan migrasi baru saja
 *   bun run setup --reset admin   membuat kata sandi baru untuk akun yang lupa
 */
import { parseArgs } from 'node:util';
import { newId, newPassword } from '../src/lib/id';
import { hashPassword } from '../src/server/auth';
import { getSql } from '../src/server/db';
import { migrate } from '../src/server/migrate';

const { values } = parseArgs({
  options: {
    sekolah: { type: 'string' },
    admin: { type: 'string' },
    akun: { type: 'string', default: 'admin' },
    reset: { type: 'string' },
  },
});

const sql = getSql();
try {
  const applied = await migrate(sql);
  console.log(applied.length > 0 ? `Migrasi: ${applied.join(', ')}` : 'Database sudah terbaru.');

  const password = newPassword(12);
  const hash = await hashPassword(password);
  if (values.reset) {
    const username = values.reset.toLowerCase();
    const users = await sql`
      update qwikbase.users set password_hash = ${hash}, must_change_password = true
      where username = ${username} returning id`;
    if (!users[0]) throw new Error(`Akun "${username}" tidak ada.`);
    await sql`delete from qwikbase.sessions where user_id = ${users[0].id}`;
    console.log(`Kata sandi baru untuk ${username}: ${password}`);
  } else {
    const [admin] = await sql`select 1 from qwikbase.users where role = 'admin' and active`;
    if (admin) console.log('Admin sudah ada.');
    else if (!values.sekolah || !values.admin) {
      throw new Error('Belum ada admin. Isi --sekolah "Nama Sekolah" dan --admin "Nama Admin".');
    } else {
      const username = values.akun.toLowerCase();
      if (!/^[a-z0-9._@-]{2,40}$/.test(username)) throw new Error('Nama akun tidak valid.');
      await sql.begin(async (tx) => {
        await tx`
          insert into qwikbase.school (name) values (${values.sekolah ?? ''})
          on conflict (id) do update set name = excluded.name`;
        await tx`
          insert into qwikbase.users (id, name, username, role, password_hash)
          values (${newId()}, ${values.admin ?? ''}, ${username}, 'admin', ${hash})`;
      });
      console.log(`Admin dibuat.\n  Nama akun : ${username}\n  Kata sandi: ${password}`);
      console.log('Kata sandi ini hanya tampil sekali dan harus diganti saat pertama masuk.');
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
