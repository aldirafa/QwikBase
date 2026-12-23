'use client';

import { KeyRound, Plus, Upload } from 'lucide-react';
import { useState } from 'react';
import { type Change, PASSWORD_MIN } from '@/lib/changes';
import { newId, newPassword } from '@/lib/id';
import { t } from '@/lib/teks';
import type { Database, Role, User } from '@/lib/types';
import { Field } from '../ui';
import { ImportStudents } from './import';
import { FormDialog, RowActions, Table, useDelete } from './parts';

const ROLES: Role[] = ['siswa', 'guru', 'admin'];

export function UserPanel({ db }: { db: Database }) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [editing, setEditing] = useState<User | null>(null);
  const [importing, setImporting] = useState(false);
  const { request, dialog } = useDelete();
  const q = query.trim().toLowerCase();
  const users = db.users
    .filter(
      (u) => (!role || u.role === role) && `${u.name} ${u.username}`.toLowerCase().includes(q),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));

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
          className="btn btn-plain sm:ml-auto"
          onClick={() => setImporting(true)}
        >
          <Upload aria-hidden size={18} />
          {t.importer.open}
        </button>
        <button
          type="button"
          className="btn btn-primary"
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
                  onDelete={() => request(user.name, { type: 'hapusPengguna', id: user.id })}
                />
              </td>
            </tr>
          ))}
        </Table>
      )}
      {editing && <UserForm db={db} initial={editing} onClose={() => setEditing(null)} />}
      {importing && <ImportStudents db={db} onClose={() => setImporting(false)} />}
      {dialog}
    </>
  );
}

function UserForm({ db, initial, onClose }: { db: Database; initial: User; onClose: () => void }) {
  const [user, setUser] = useState(initial);
  const isNew = !db.users.some((u) => u.id === initial.id);
  const [password, setPassword] = useState(() => (isNew ? newPassword() : undefined));

  const change = (): Change => {
    const { classId, ...rest } = user;
    return {
      type: 'simpanPengguna',
      user: {
        ...rest,
        name: user.name.trim(),
        username: user.username.trim().toLowerCase(),
        ...(user.role === 'siswa' && classId ? { classId } : {}),
      },
      ...(password === undefined ? {} : { password }),
    };
  };

  return (
    <FormDialog
      title={isNew ? t.admin.addUser : t.admin.editUser}
      change={change}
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
                required={user.active}
                value={user.classId ?? ''}
                onChange={(e) => setUser({ ...user, classId: e.target.value })}
              >
                <option value="">{t.admin.chooseClass}</option>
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
      {password === undefined ? (
        <button type="button" className="btn btn-plain" onClick={() => setPassword(newPassword())}>
          <KeyRound aria-hidden size={18} />
          {t.admin.newPassword}
        </button>
      ) : (
        <Field label={t.admin.firstPassword} help={t.admin.passwordHelp}>
          {(props) => (
            <input
              {...props}
              className="input"
              required
              minLength={PASSWORD_MIN}
              maxLength={200}
              autoComplete="off"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>
      )}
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
