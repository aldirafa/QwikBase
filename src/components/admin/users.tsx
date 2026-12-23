'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { materialsOfUser } from '@/lib/rules';
import { newId, upsert } from '@/lib/store';
import { t } from '@/lib/teks';
import type { Database, Role, User } from '@/lib/types';
import { toast } from '../toast';
import { Confirm, Field } from '../ui';
import { FormDialog, RowActions, sameName, Table } from './parts';
import { save } from './save';

const ROLES: Role[] = ['siswa', 'guru', 'admin'];

const hasOtherAdmin = (db: Database, id: string) =>
  db.users.some((u) => u.role === 'admin' && u.active && u.id !== id);

export function UserPanel({ db }: { db: Database }) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const q = query.trim().toLowerCase();
  const users = db.users
    .filter(
      (u) => (!role || u.role === role) && `${u.name} ${u.username}`.toLowerCase().includes(q),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));

  const requestDelete = (user: User) => {
    const materials = materialsOfUser(db, user);
    if (materials > 0) toast(t.admin.userHasMaterials(materials));
    else if (user.role === 'admin' && !hasOtherAdmin(db, user.id)) toast(t.admin.lastAdmin);
    else setDeleting(user);
  };

  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full sm:w-72">
          <Field label={t.admin.searchUser}>
            {(props) => (
              <input
                {...props}
                type="search"
                className="input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
          </Field>
        </div>
        <Field label={t.admin.role}>
          {(props) => (
            <select
              {...props}
              className="input"
              value={role}
              onChange={(e) => setRole(e.target.value as Role | '')}
            >
              <option value="">{t.common.all}</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t.role[r]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <button
          type="button"
          className="btn btn-primary sm:ml-auto"
          onClick={() =>
            setEditing({
              id: newId(),
              name: '',
              username: '',
              role: 'siswa',
              classId: db.classes[0]?.id,
              active: true,
            })
          }
        >
          <Plus aria-hidden size={20} />
          {t.admin.addUser}
        </button>
      </div>
      {users.length === 0 ? (
        <p className="py-10 text-lg text-pudar">{t.admin.noUsers}</p>
      ) : (
        <Table
          columns={[t.admin.name, t.admin.username, t.admin.role, t.admin.class, t.admin.status]}
        >
          {users.map((user) => (
            <tr key={user.id}>
              <td className="font-semibold">{user.name}</td>
              <td>{user.username}</td>
              <td>{t.role[user.role]}</td>
              <td className="whitespace-nowrap">
                {db.classes.find((c) => c.id === user.classId)?.name}
              </td>
              <td className={user.active ? '' : 'text-galat'}>
                {user.active ? t.admin.active : t.admin.inactive}
              </td>
              <td>
                <RowActions
                  name={user.name}
                  onEdit={() => setEditing(user)}
                  onDelete={() => requestDelete(user)}
                />
              </td>
            </tr>
          ))}
        </Table>
      )}
      {editing && <UserForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          title={t.admin.deleteTitle(deleting.name)}
          body={t.admin.deleteBody}
          action={t.common.remove}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            save(
              (d) => ({ ...d, users: d.users.filter((u) => u.id !== deleting.id) }),
              t.admin.deleted,
            );
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}

function UserForm({ db, initial, onClose }: { db: Database; initial: User; onClose: () => void }) {
  const [user, setUser] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const before = db.users.find((u) => u.id === user.id);
    if (db.users.some((u) => u.id !== user.id && sameName(u.username, user.username))) {
      return setError(t.admin.usernameTaken);
    }
    if (before && before.role !== user.role && materialsOfUser(db, before) > 0) {
      return setError(t.admin.roleHasMaterials);
    }
    if (
      before?.role === 'admin' &&
      !(user.role === 'admin' && user.active) &&
      !hasOtherAdmin(db, user.id)
    ) {
      return setError(t.admin.lastAdmin);
    }
    const { classId, ...rest } = user;
    const next: User = {
      ...rest,
      name: user.name.trim(),
      username: user.username.trim().toLowerCase(),
      ...(user.role === 'siswa' ? { classId } : {}),
    };
    if (save((d) => ({ ...d, users: upsert(d.users, next) }))) onClose();
  };

  return (
    <FormDialog
      title={db.users.some((u) => u.id === initial.id) ? t.admin.editUser : t.admin.addUser}
      error={error}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label={t.admin.name}>
        {(props) => (
          <input
            {...props}
            className="input"
            required
            pattern=".*\S.*"
            maxLength={80}
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
        )}
      </Field>
      <Field label={t.admin.username}>
        {(props) => (
          <input
            {...props}
            className="input"
            required
            pattern=".*\S.*"
            maxLength={40}
            autoComplete="off"
            value={user.username}
            onChange={(e) => setUser({ ...user, username: e.target.value })}
          />
        )}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.admin.role}>
          {(props) => (
            <select
              {...props}
              className="input"
              value={user.role}
              onChange={(e) =>
                setUser({
                  ...user,
                  role: e.target.value as Role,
                  classId: user.classId ?? db.classes[0]?.id,
                })
              }
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t.role[r]}
                </option>
              ))}
            </select>
          )}
        </Field>
        {user.role === 'siswa' && (
          <Field label={t.admin.class}>
            {(props) => (
              <select
                {...props}
                className="input"
                required
                value={user.classId ?? ''}
                onChange={(e) => setUser({ ...user, classId: e.target.value })}
              >
                {db.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          className="size-5 accent-pulpen"
          checked={user.active}
          onChange={(e) => setUser({ ...user, active: e.target.checked })}
        />
        {t.admin.activeHelp}
      </label>
    </FormDialog>
  );
}
