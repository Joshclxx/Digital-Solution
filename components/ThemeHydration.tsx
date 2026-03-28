'use client';

import { useEffect } from 'react';
import { useStore } from '@/store/useStore';

/**
 * Hydrates the theme class on <html> from the persisted Zustand store.
 * Runs once on mount to prevent flash-of-wrong-theme.
 */
export const ThemeHydration = () => {
  const theme = useStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return null;
};
