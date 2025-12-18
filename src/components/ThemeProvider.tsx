'use client';

import { useEffect } from 'react';
import { useThemeStore, themeConfigs } from '@/store/themeStore';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeStore();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = document.documentElement;
      const config = themeConfigs[theme];

      // Apply theme colors
      root.style.setProperty('--primary', config.primary);
      root.style.setProperty('--background', config.background);
      root.style.setProperty('--foreground', config.foreground);

      // Toggle dark class for dark theme
      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  return <>{children}</>;
}

