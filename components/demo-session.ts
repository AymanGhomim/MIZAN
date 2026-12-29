'use client';

import {useSyncExternalStore} from 'react';

// Temporarily bypass the demo login. Set this build-time flag to restore it.
export const DEMO_LOGIN_ENABLED = process.env.NEXT_PUBLIC_MIZAN_DEMO_LOGIN === 'true';

const KEY = 'mizan-demo-session';
const EVENT = 'mizan-demo-session-changed';
let memorySession = false;

function getSnapshot() {
  if (typeof window === 'undefined') return false;
  try { return window.sessionStorage.getItem(KEY) === 'active'; }
  catch { return memorySession; }
}

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

export function useDemoSession() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function setDemoSession(active: boolean) {
  memorySession = active;
  try {
    if (active) window.sessionStorage.setItem(KEY, 'active');
    else window.sessionStorage.removeItem(KEY);
  } catch { /* The preview can still run for this page if storage is unavailable. */ }
  window.dispatchEvent(new Event(EVENT));
}
