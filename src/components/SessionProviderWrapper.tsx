// src/components/SessionProviderWrapper.tsx
"use client";

import { SessionProvider } from 'next-auth/react';

interface Props {
  children: React.ReactNode;
}

// This component provides the session context to all client components below it
export default function SessionProviderWrapper({ children }: Props) {
  return <SessionProvider>{children}</SessionProvider>;
}