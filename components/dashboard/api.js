'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Call the dashboard API; throws { code, detail } so the UI can explain it. A path that starts with / is used as it is. */
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(path.startsWith('/') ? path : `/api/agent/${path}`, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw { code: 'offline' };
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.error === 'unauthorized') window.location.reload(); // session ended → login
  if (!res.ok) throw { code: data.error, detail: data.detail };
  return data;
}

/** Load `path`, and again every `every` ms while the tab is visible. No path: nothing to load. */
export function useApi(path, every) {
  const [state, setState] = useState({ data: null, error: null });
  const latest = useRef(path);
  latest.current = path;

  const reload = useCallback(async () => {
    try {
      const data = await api(path);
      if (latest.current === path) setState({ data, error: null });
    } catch (error) {
      if (latest.current === path) setState((s) => ({ ...s, error }));
    }
  }, [path]);

  useEffect(() => {
    if (!path) return undefined;
    reload();
    if (!every) return undefined;
    const timer = setInterval(() => !document.hidden && reload(), every);
    return () => clearInterval(timer);
  }, [path, reload, every]);

  return { ...state, reload };
}
