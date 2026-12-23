'use client';

import { type ReactNode, useActionState } from 'react';
import { PASSWORD_MIN } from '@/lib/changes';
import { useStore } from '@/lib/store';
import { t } from '@/lib/teks';
import { changePassword, signIn, signOut } from '@/server/actions';
import { Field } from './ui';

/** Judul di papan tulis, isian di bawah rak, sama seperti halaman utama. */
function BoardPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="bg-papan text-white">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6">
          <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-[60ch] text-lg text-white/85">{intro}</p>
        </div>
        <div className="h-4 border-t-4 border-[#d9a566] bg-[#a8713a]" />
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="max-w-sm space-y-5">{children}</div>
      </div>
    </>
  );
}

const Problem = ({ children }: { children: string | undefined }) =>
  children ? (
    <p role="alert" className="font-semibold text-galat">
      {children}
    </p>
  ) : null;

export function SignInPage() {
  const { db } = useStore();
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <BoardPage title={t.account.signInTitle(db.school.name)} intro={t.account.signInIntro}>
      <form action={action} className="space-y-5">
        <Field label={t.admin.username}>
          {(props) => (
            <input
              {...props}
              name="akun"
              className="input"
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              defaultValue={state.username}
            />
          )}
        </Field>
        <Field label={t.account.password}>
          {(props) => (
            <input
              {...props}
              name="sandi"
              type="password"
              className="input"
              required
              autoComplete="current-password"
            />
          )}
        </Field>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="ingat"
            value="ya"
            className="mt-1 size-5 shrink-0 accent-pulpen"
          />
          <span>
            {t.account.remember}
            <span className="block text-sm text-pudar">{t.account.rememberHelp}</span>
          </span>
        </label>
        <Problem>{state.error}</Problem>
        <button type="submit" className="btn btn-primary w-full" disabled={pending}>
          {t.account.signIn}
        </button>
      </form>
    </BoardPage>
  );
}

function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  const fields = [
    ['lama', t.account.current, 'current-password', undefined],
    ['baru', t.account.next, 'new-password', t.account.nextHelp],
    ['ulang', t.account.repeat, 'new-password', undefined],
  ] as const;
  return (
    <form action={action} className="space-y-5">
      {fields.map(([name, label, autoComplete, help]) => (
        <Field key={name} label={label} help={help}>
          {(props) => (
            <input
              {...props}
              name={name}
              type="password"
              className="input"
              required
              minLength={name === 'lama' ? undefined : PASSWORD_MIN}
              autoComplete={autoComplete}
            />
          )}
        </Field>
      ))}
      <Problem>{state.error}</Problem>
      {state.done && (
        <p role="status" className="font-semibold">
          {t.account.changed}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {t.account.change}
      </button>
    </form>
  );
}

/** Menggantikan isi semua halaman sampai kata sandi dari admin diganti. */
export function FirstPasswordPage() {
  return (
    <BoardPage title={t.account.firstTitle} intro={t.account.firstIntro}>
      <PasswordForm />
    </BoardPage>
  );
}

export function AccountPage() {
  const { db, viewer } = useStore();
  if (!viewer.user) return null;
  const className = db.classes.find((c) => c.id === viewer.user?.classId)?.name;
  return (
    <BoardPage
      title={viewer.user.name}
      intro={`${className ? t.grade(className) : t.role[viewer.user.role]}, ${viewer.user.username}`}
    >
      <h2 className="text-2xl font-bold">{t.account.change}</h2>
      <PasswordForm />
    </BoardPage>
  );
}

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="min-h-11 px-3 font-semibold hover:underline">
        {t.account.signOut}
      </button>
    </form>
  );
}
