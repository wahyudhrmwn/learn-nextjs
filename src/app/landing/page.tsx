'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/store/themeStore';
import { getTranslation } from '@/lib/translations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import {
  Globe,
  Palette,
  Zap,
  Shield,
  Code,
  Rocket,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function LandingPage() {
  const { theme, language, setTheme } = useThemeStore();
  const t = getTranslation(language);

  // Apply theme on mount and when theme changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = document.documentElement;
      const themeConfigs = {
        light: {
          primary: 'oklch(0.205 0 0)',
          background: 'oklch(1 0 0)',
          foreground: 'oklch(0.145 0 0)',
        },
        dark: {
          primary: 'oklch(0.922 0 0)',
          background: 'oklch(0.145 0 0)',
          foreground: 'oklch(0.985 0 0)',
        },
        blue: {
          primary: 'oklch(0.5 0.2 250)',
          background: 'oklch(0.98 0.01 250)',
          foreground: 'oklch(0.15 0.05 250)',
        },
        green: {
          primary: 'oklch(0.5 0.2 150)',
          background: 'oklch(0.98 0.01 150)',
          foreground: 'oklch(0.15 0.05 150)',
        },
        purple: {
          primary: 'oklch(0.5 0.2 300)',
          background: 'oklch(0.98 0.01 300)',
          foreground: 'oklch(0.15 0.05 300)',
        },
        orange: {
          primary: 'oklch(0.6 0.2 60)',
          background: 'oklch(0.98 0.01 60)',
          foreground: 'oklch(0.15 0.05 60)',
        },
        pink: {
          primary: 'oklch(0.6 0.2 350)',
          background: 'oklch(0.98 0.01 350)',
          foreground: 'oklch(0.15 0.05 350)',
        },
      };

      const config = themeConfigs[theme];
      root.style.setProperty('--primary', config.primary);
      root.style.setProperty('--background', config.background);
      root.style.setProperty('--foreground', config.foreground);

      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  const features = [
    {
      icon: Globe,
      title: t.features.items[0].title,
      description: t.features.items[0].description,
      color: 'text-blue-500',
    },
    {
      icon: Palette,
      title: t.features.items[1].title,
      description: t.features.items[1].description,
      color: 'text-purple-500',
    },
    {
      icon: Sparkles,
      title: t.features.items[2].title,
      description: t.features.items[2].description,
      color: 'text-pink-500',
    },
    {
      icon: Layers,
      title: t.features.items[3].title,
      description: t.features.items[3].description,
      color: 'text-green-500',
    },
  ];

  const techStack = [
    { name: 'Next.js', description: 'React Framework' },
    { name: 'TypeScript', description: 'Type Safety' },
    { name: 'Zustand', description: 'State Management' },
    { name: 'Tailwind CSS', description: 'Styling' },
    { name: 'shadcn/ui', description: 'UI Components' },
    { name: 'Lucide Icons', description: 'Icon Library' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>{t.welcome}</span>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              {t.hero.title}
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              {t.hero.description}
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/">
                <Button size="lg" className="group">
                  {t.hero.cta}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline">
                  {t.getStarted}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Settings Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {t.theme} & {t.language}
            </h2>
            <p className="text-muted-foreground">
              {t.selectTheme} dan {t.selectLanguage} sesuai preferensi Anda
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">{t.features.title}</h2>
            <p className="text-muted-foreground">
              {t.hero.description}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className={cn('mb-4 inline-flex rounded-lg bg-primary/10 p-3', feature.color)}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">{t.stats.title}</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-4">
            {t.stats.items.map((stat, index) => (
              <Card key={index} className="text-center">
                <CardContent className="pt-6">
                  <div className="mb-2 text-4xl font-bold text-primary">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-12 md:py-20 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">{t.builtWith}</h2>
            <p className="text-muted-foreground">{t.technology}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {techStack.map((tech, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{tech.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{tech.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <Card className="border-primary/50 bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader className="text-center">
              <CardTitle className="mb-4 text-3xl md:text-4xl">
                {t.hero.title}
              </CardTitle>
              <CardDescription className="text-lg">
                {t.hero.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Link href="/">
                <Button size="lg" className="group">
                  {t.hero.cta}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

