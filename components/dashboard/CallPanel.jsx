'use client';

import { localPhone } from '@/lib/agent/phone';
import { useApi } from './api';
import { Mode, OutcomeBadge } from './common';
import { Dialog, Loading, Notice, Player, Problem } from './kit';
import { length, t, when } from './text';

export default function CallPanel({ locale, id, onClose }) {
  const p = t(locale);
  const { data, error } = useApi(`calls/${id}`);
  const call = data?.call;

  return (
    <Dialog
      locale={locale}
      side
      onClose={onClose}
      title={call ? call.name || <bdi>{localPhone(call.phone)}</bdi> : p('المكالمة', 'Call')}
      about={
        call && (
          <span className="dsh-row">
            {call.name && <bdi>{localPhone(call.phone)}</bdi>}
            <span>{when(locale, call.started_at)}</span>
            <bdi>{length(call.duration_secs)}</bdi>
          </span>
        )
      }
    >
      <Problem locale={locale} error={error} />
      {!call && !error && <Loading locale={locale} />}
      {call && (
        <>
          <div className="dsh-row">
            <OutcomeBadge locale={locale} outcome={call.outcome} />
            <Mode locale={locale} mode={call.mode} />
          </div>
          {call.summary && <p dir="auto">{call.summary}</p>}
          {call.note && <Notice><bdi>{call.note}</bdi></Notice>}
          {call.error && <Notice tone="bad">{call.error}</Notice>}
          {call.has_audio && <Player locale={locale} src={`/api/agent/calls/${id}/audio`} />}
          {call.transcript?.length > 0 ? (
            <ol className="dsh-talk" lang="ar" dir="rtl">
              {call.transcript.map((turn, i) => (
                <li key={i} className={`is-${turn.role}`}>
                  <small>{turn.role === 'agent' ? p('الموظف الآلي', 'Agent') : p('العميل', 'Customer')}</small>
                  {turn.text}
                </li>
              ))}
            </ol>
          ) : (
            <p className="dsh-none">{call.status === 'active' ? p('المكالمة جارية. تظهر النتيجة بعد انتهائها.', 'The call is in progress. The result appears once it ends.') : p('لا يوجد كلام في هذه المكالمة.', 'Nothing was said on this call.')}</p>
          )}
        </>
      )}
    </Dialog>
  );
}
