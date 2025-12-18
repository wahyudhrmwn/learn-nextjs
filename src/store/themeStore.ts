import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'blue' | 'green' | 'purple' | 'orange' | 'pink';
export type Language = 'id' | 'en' | 'es' | 'fr' | 'de' | 'ja';

export interface ThemeConfig {
  name: string;
  primary: string;
  background: string;
  foreground: string;
}

export const themeConfigs: Record<Theme, ThemeConfig> = {
  light: {
    name: 'Light',
    primary: 'oklch(0.205 0 0)',
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.145 0 0)',
  },
  dark: {
    name: 'Dark',
    primary: 'oklch(0.922 0 0)',
    background: 'oklch(0.145 0 0)',
    foreground: 'oklch(0.985 0 0)',
  },
  blue: {
    name: 'Blue',
    primary: 'oklch(0.5 0.2 250)',
    background: 'oklch(0.98 0.01 250)',
    foreground: 'oklch(0.15 0.05 250)',
  },
  green: {
    name: 'Green',
    primary: 'oklch(0.5 0.2 150)',
    background: 'oklch(0.98 0.01 150)',
    foreground: 'oklch(0.15 0.05 150)',
  },
  purple: {
    name: 'Purple',
    primary: 'oklch(0.5 0.2 300)',
    background: 'oklch(0.98 0.01 300)',
    foreground: 'oklch(0.15 0.05 300)',
  },
  orange: {
    name: 'Orange',
    primary: 'oklch(0.6 0.2 60)',
    background: 'oklch(0.98 0.01 60)',
    foreground: 'oklch(0.15 0.05 60)',
  },
  pink: {
    name: 'Pink',
    primary: 'oklch(0.6 0.2 350)',
    background: 'oklch(0.98 0.01 350)',
    foreground: 'oklch(0.15 0.05 350)',
  },
};

interface ThemeState {
  theme: Theme;
  language: Language;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      language: 'id',
      setTheme: (theme) => {
        set({ theme });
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
      },
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'theme-storage',
    }
  )
);

