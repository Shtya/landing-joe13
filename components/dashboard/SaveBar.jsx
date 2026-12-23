'use client';

import { useEffect } from 'react';
import { Button, Problem } from './kit';
import { t } from './text';

/** Appears while a form has changes that are not saved. form: from useSettings(). */
export default function SaveBar({ locale, form, formId }) {
  const p = t(locale);
  const { dirty, busy, error, save, reset } = form;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return (
    <>
      <Problem locale={locale} error={error} />
      {dirty && (
        <div className="dsh-save" role="region" aria-label={p('حفظ التغييرات', 'Save changes')}>
          <span>{p('لديك تغييرات لم تُحفظ', 'You have unsaved changes')}</span>
          <Button kind="ghost" onClick={reset} disabled={busy}>
            {p('تراجع', 'Discard')}
          </Button>
          <Button busy={busy} {...(formId ? { type: 'submit', form: formId } : { onClick: save })}>
            {p('حفظ التغييرات', 'Save changes')}
          </Button>
        </div>
      )}
    </>
  );
}
