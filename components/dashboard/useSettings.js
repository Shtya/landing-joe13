'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAgent } from './AgentContext';
import { api, useApi } from './api';
import { useToast } from './kit';
import { t } from './text';

/** Form state for the open agent, shared by its Settings and Setup pages. */
export function useSettings() {
  const agent = useAgent();
  const router = useRouter();
  const toast = useToast();
  const { locale } = useParams();
  const { data, error, reload } = useApi(agent.path('settings'));
  const [draft, setDraft] = useState({});
  const [state, setState] = useState({ busy: false, error: null });
  const values = data && { name: data.name, ...data.settings, ...draft };

  const saved = (key) => (key === 'name' ? data.name : data.settings[key]);
  /** Going back to the saved value counts as no change. */
  const set = (key, value) =>
    setDraft(({ [key]: _, ...rest }) => (JSON.stringify(value) === JSON.stringify(saved(key)) ? rest : { ...rest, [key]: value }));
  const reset = () => {
    setDraft({});
    setState({ busy: false, error: null });
  };

  async function save() {
    setState({ busy: true, error: null });
    let stored = false;
    let failure = null;
    const { name, ...settings } = values;
    try {
      await api(agent.path('settings'), { method: 'PUT', body: { name, settings } });
      stored = true;
      // keep the voice platform's copy in step with ours
      if (values.delivery === 'talk' && data.keys.elevenlabs && values.voiceId) await api(agent.path('sync'), { method: 'POST' });
    } catch (err) {
      failure = err;
    }
    if (stored) {
      await reload();
      setDraft({}); // rejected values stay in the form to be corrected
      if (name !== agent.name || values.delivery !== agent.delivery) router.refresh();
    }
    setState({ busy: false, error: failure });
    if (!failure) toast(t(locale)('تم الحفظ', 'Saved'));
  }

  return { data, values, set, save, reset, reload, dirty: Object.keys(draft).length > 0, busy: state.busy, error: state.error || error };
}
