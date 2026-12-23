'use client';

import { useState } from 'react';
import { api } from './api';
import { Button, Field, Input, PasswordInput, Problem } from './kit';
import { t } from './text';

// A call line drawn as decoration: height, then tone.
const LINE = '1m 2m 3i 4g 2m 5g 4g 2m 3w 4g 2m 2m 5g 3i 4g 5g 2m 4g 3w 2m 5g 4g 4g 2m 3i 5g 2m 4g 5g 4g 2m 3i 4g 5g 2m 1m'.split(' ');
const TONE = { m: 'mute', i: 'info', g: 'good', w: 'warn' };

export default function Login({ locale }) {
  const p = t(locale);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('login', { method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget)) });
      window.location.assign(`/${locale}/dashboard`);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <main className="dsh-login">
      {/* post: if scripts fail, the password must not land in the address bar */}
      <form method="post" onSubmit={submit}>
        <h1>{p('تسجيل الدخول', 'Sign in')}</h1>
        <Field label={p('البريد الإلكتروني', 'Email')}>
          <Input name="email" type="email" dir="ltr" autoComplete="username" required />
        </Field>
        <Field label={p('كلمة المرور', 'Password')}>
          <PasswordInput locale={locale} name="password" autoComplete="current-password" required />
        </Field>
        <Problem locale={locale} error={error} />
        <Button type="submit" busy={busy}>
          {p('دخول', 'Sign in')}
        </Button>
      </form>
      <aside>
        <span className="dsh-logo" role="img" aria-label="JOE13" />
        <div className="dsh-trace" aria-hidden>
          {LINE.map(([level, tone], i) => (
            <i key={i} className={`is-${TONE[tone]} l${level}`} style={{ '--i': i }} />
          ))}
        </div>
        <p>{p('كل عميل خط، وكل خط له نتيجة.', 'Every customer is a line, and every line has a result.')}</p>
      </aside>
    </main>
  );
}
