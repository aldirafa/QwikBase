-- Schema sendiri, bukan public: di Supabase, schema public otomatis terbuka lewat Data API.
create table qwikbase.school (
  id int primary key default 1 check (id = 1),
  name text not null,
  tagline text not null default '',
  address text not null default ''
);

create table qwikbase.classes (
  id text primary key,
  name text not null,
  grade int not null check (grade between 7 and 12)
);
create unique index on qwikbase.classes (lower(name));

create table qwikbase.subjects (
  id text primary key,
  name text not null,
  color text not null check (color ~ '^#[0-9a-f]{6}$')
);
create unique index on qwikbase.subjects (lower(name));

create table qwikbase.users (
  id text primary key,
  name text not null,
  username text not null check (username = lower(username)),
  role text not null check (role in ('siswa', 'guru', 'admin')),
  class_id text references qwikbase.classes,
  active boolean not null default true,
  password_hash text not null,
  must_change_password boolean not null default true,
  check (role = 'siswa' or class_id is null)
);
create unique index on qwikbase.users (username);
create index on qwikbase.users (class_id);

-- Yang disimpan hanya hash token, jadi isi tabel ini tidak bisa dipakai untuk masuk.
create table qwikbase.sessions (
  token_hash text primary key,
  user_id text not null references qwikbase.users on delete cascade,
  expires_at timestamptz not null
);
create index on qwikbase.sessions (user_id);

create table qwikbase.login_attempts (
  key text not null,
  at timestamptz not null default now()
);
create index on qwikbase.login_attempts (key, at);

create table qwikbase.materials (
  id text primary key,
  title text not null,
  summary text not null default '',
  grade int not null check (grade between 7 and 12),
  subject_id text not null references qwikbase.subjects,
  teacher_id text not null references qwikbase.users,
  visibility text not null check (visibility in ('publik', 'siswa', 'kelas')),
  status text not null check (status in ('draf', 'terbit')),
  blocks jsonb not null default '[]',
  -- Teks yang sudah dinormalkan untuk pencarian.
  search_text text not null default '',
  updated_at timestamptz not null default now()
);
create index on qwikbase.materials (subject_id);
create index on qwikbase.materials (teacher_id);

create table qwikbase.material_classes (
  material_id text not null references qwikbase.materials on delete cascade,
  class_id text not null references qwikbase.classes,
  primary key (material_id, class_id)
);
create index on qwikbase.material_classes (class_id);

-- material_id kosong berarti gambar baru diunggah dan materinya belum disimpan.
create table qwikbase.images (
  id text primary key,
  material_id text references qwikbase.materials on delete cascade,
  owner_id text references qwikbase.users on delete set null,
  type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create index on qwikbase.images (material_id);
