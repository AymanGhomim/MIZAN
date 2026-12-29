'use client';

import type { ReactNode } from 'react';
import { useDemoSession } from './demo-session';
import Login from './login';

export default function DemoGate({children}: {children: ReactNode}) {
  const active = useDemoSession();
  return active ? children : <Login/>;
}
