'use client';

import type { ReactNode } from 'react';
import { DEMO_LOGIN_ENABLED, useDemoSession } from './demo-session';
import Login from './login';

export default function DemoGate({children}: {children: ReactNode}) {
  const active = useDemoSession();
  return !DEMO_LOGIN_ENABLED || active ? children : <Login/>;
}
