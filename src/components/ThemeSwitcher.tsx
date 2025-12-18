'use client';

import { useThemeStore, themeConfigs, type Theme } from '@/store/themeStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getTranslation } from '@/lib/translations';

export default function ThemeSwitcher() {
  const { theme, setTheme, language } = useThemeStore();
  const t = getTranslation(language);

  const themes: Theme[] = ['light', 'dark', 'blue', 'green', 'purple', 'orange', 'pink'];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" />
          <CardTitle>{t.selectTheme}</CardTitle>
        </div>
        <CardDescription>
          {t.theme}: {themeConfigs[theme].name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {themes.map((themeOption) => {
            const config = themeConfigs[themeOption];
            const isActive = theme === themeOption;

            return (
              <button
                key={themeOption}
                onClick={() => setTheme(themeOption)}
                className={cn(
                  'relative p-4 rounded-lg border-2 transition-all hover:scale-105',
                  isActive
                    ? 'border-primary shadow-lg'
                    : 'border-border hover:border-primary/50'
                )}
                style={{
                  backgroundColor: config.background,
                  color: config.foreground,
                }}
              >
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="w-12 h-12 rounded-full border-2"
                    style={{
                      backgroundColor: config.primary,
                      borderColor: config.foreground,
                    }}
                  />
                  <span className="text-sm font-medium">{config.name}</span>
                </div>
                {isActive && (
                  <div className="absolute top-2 right-2">
                    <div className="bg-primary text-primary-foreground rounded-full p-1">
                      <Check className="h-3 w-3" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

