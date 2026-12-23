'use client';

import { createContext, useContext, useMemo } from 'react';
import { allOutcomes } from '@/lib/agent/outcomes';
import { typeOf } from '@/lib/agent/types';

const Context = createContext(null);

/** The agent whose pages are open: { id, name, type, delivery, successLabel, outcomes, base, path }. */
export const useAgent = () => useContext(Context);

export function AgentProvider({ locale, id, name, type, delivery, children }) {
  const agent = useMemo(() => {
    const kind = typeOf(type);
    return {
      id,
      name,
      type: kind,
      delivery, // 'message' (plays a recording) or 'talk'
      successLabel: delivery === 'message' ? { ar: 'سمعوا الرسالة كاملة', en: 'Heard the whole message' } : kind.successLabel,
      outcomes: allOutcomes(kind),
      base: `/${locale}/dashboard/agents/${id}`,
      path: (to) => `agents/${id}/${to}`, // this agent's part of the API
    };
  }, [locale, id, name, type, delivery]);
  return <Context.Provider value={agent}>{children}</Context.Provider>;
}
