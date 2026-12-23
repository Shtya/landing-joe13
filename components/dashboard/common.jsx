'use client';

import { HEARD, LINE, answeredOutcomes, isSuccess, spokenOutcomes } from '@/lib/agent/outcomes';
import { useAgent } from './AgentContext';
import { Badge, Bars, Funnel } from './kit';
import { STATUS, t } from './text';

// How campaigns, calls and outcomes look, built from the kit.

export function OutcomeBadge({ locale, outcome }) {
  const found = useAgent().outcomes[outcome];
  return found ? <Badge tone={found.tone}>{found[locale]}</Badge> : <span className="dsh-dim">–</span>;
}

export const StatusBadge = ({ locale, status }) => (
  <Badge tone={STATUS[status].tone} live={status === 'running'}>
    {STATUS[status][locale]}
  </Badge>
);

export const Mode = ({ locale, mode }) => <span className={mode === 'live' ? 'dsh-mode is-live-calls' : 'dsh-mode'}>{mode === 'live' ? t(locale)('مكالمات حقيقية', 'Real calls') : t(locale)('تجربة بدون اتصال', 'Test, no calls')}</span>;

/** One person on the call line: how far the agent got with them, and the result. */
export function traceItem({ type, outcomes, locale }, { outcome, status = 'done', attempts = 1, confirmed }) {
  const p = t(locale);
  if (status === 'calling') return { tone: 'now', level: 5, label: p('يتصل الآن', 'Calling now') };
  if (confirmed) return { tone: 'good', level: 5, label: type.goal.label[locale] };
  const found = attempts > 0 && outcomes[outcome];
  if (!found) return { tone: 'mute', level: 1, label: p('في الانتظار', 'Waiting') };
  const level = isSuccess(type, outcome) ? 4 : Object.hasOwn(answeredOutcomes(type), outcome) ? 3 : 2;
  return { tone: found.tone, level, label: found[locale] };
}

export function Numbers({ locale, counts }) {
  const p = t(locale);
  const { type, delivery, successLabel } = useAgent();
  return (
    <Funnel
      steps={[
        { label: p('العملاء', 'Customers'), value: counts.total },
        { label: delivery === 'message' ? p('ردّوا على المكالمة', 'Answered the call') : p('ردّوا وتحدثوا', 'Answered and talked'), value: counts.answered, of: counts.total },
        { label: successLabel[locale], value: counts.agreed, of: counts.answered },
        { label: type.goal.label[locale], value: counts.confirmed, of: counts.total },
      ]}
    />
  );
}

export function Outcomes({ locale, rows, ...rest }) {
  const { outcomes } = useAgent();
  return <Bars rows={rows.map((r) => ({ key: r.outcome, n: r.n, label: outcomes[r.outcome]?.[locale] || r.outcome, tone: outcomes[r.outcome]?.tone || 'mute' }))} {...rest} />;
}

/** Outcomes this agent's calls can have, as dropdown options. The current one always stays listed. */
export function useOutcomeOptions(locale, current) {
  const p = t(locale);
  const { type, delivery, outcomes } = useAgent();
  const possible = delivery === 'message' ? { ...HEARD, ...LINE, do_not_call: true } : { ...spokenOutcomes(type), ...LINE };
  return Object.entries(outcomes)
    .filter(([value]) => possible[value] || value === current)
    .map(([value, o]) => ({ value, label: o[locale], tone: o.tone, group: LINE[value] || (delivery === 'message' && value === 'do_not_call') ? p('لم تتم المكالمة', 'No call took place') : p('ردّ العميل', 'The customer answered') }));
}
