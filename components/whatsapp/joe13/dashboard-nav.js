'use client';
// The dashboard sidebar (components/dashboard/Shell.jsx) shows this page's sections under
// "WhatsApp". The two talk with window events:
//   wa:state     this page -> sidebar: { tab, unread, linked }, or null when the page closes
//   wa:open-tab  sidebar -> this page: the section to open
import { useEffect, useRef } from 'react';

export function useDashboardNav({ tab, unread, linked, onOpen }) {
  const open = useRef(onOpen);
  open.current = onOpen;
  useEffect(() => {
    if (tab) window.dispatchEvent(new CustomEvent('wa:state', { detail: { tab, unread, linked } }));
  }, [tab, unread, linked]);
  useEffect(() => {
    const listen = event => open.current(event.detail);
    window.addEventListener('wa:open-tab', listen);
    return () => {
      window.removeEventListener('wa:open-tab', listen);
      window.dispatchEvent(new CustomEvent('wa:state', { detail: null }));
    };
  }, []);
}
