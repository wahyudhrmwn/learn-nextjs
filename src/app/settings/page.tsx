'use client';

import { useEffect } from 'react';
import { useThemeStore, themeConfigs } from '@/store/themeStore';
import { getTranslation } from '@/lib/translations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import {
  Globe,
  Palette,
  Settings,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Languages,
  Sun,
  Moon,
  Monitor,
  Zap,
  Shield,
  Code,
  Rocket,
  Layers,
  Eye,
  EyeOff,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Theme, Language } from '@/store/themeStore';

const languages: { code: Language; name: string; flag: string; nativeName: string }[] = [
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩', nativeName: 'Bahasa Indonesia' },
  { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'es', name: 'Español', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'ja', name: '日本語', flag: '🇯🇵', nativeName: '日本語' },
];

const themes: { value: Theme; name: string; icon: typeof Sun; description: string }[] = [
  { value: 'light', name: 'Light', icon: Sun, description: 'Terang dan cerah' },
  { value: 'dark', name: 'Dark', icon: Moon, description: 'Gelap dan nyaman' },
  { value: 'blue', name: 'Blue', icon: Palette, description: 'Biru yang menenangkan' },
  { value: 'green', name: 'Green', icon: Palette, description: 'Hijau yang segar' },
  { value: 'purple', name: 'Purple', icon: Palette, description: 'Ungu yang elegan' },
  { value: 'orange', name: 'Orange', icon: Palette, description: 'Oranye yang hangat' },
  { value: 'pink', name: 'Pink', icon: Palette, description: 'Merah muda yang manis' },
];

export default function SettingsPage() {
  const { theme, language, setTheme, setLanguage } = useThemeStore();
  const t = getTranslation(language);

  // Apply theme on mount and when theme changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = document.documentElement;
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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm">
              <Settings className="h-4 w-4 text-primary" />
              <span>{t.welcome}</span>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              {language === 'id' ? 'Pengaturan & Preferensi' : 'Settings & Preferences'}
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              {language === 'id'
                ? 'Kustomisasi bahasa dan tema website sesuai dengan preferensi Anda untuk pengalaman yang lebih personal'
                : 'Customize language and website theme according to your preferences for a more personal experience'}
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/">
                <Button size="lg" className="group">
                  {language === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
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

      {/* Language Selection Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
              <Languages className="h-5 w-5 text-primary" />
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {t.selectLanguage}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {language === 'id'
                ? 'Pilih bahasa yang Anda inginkan untuk menampilkan konten website. Perubahan akan diterapkan secara instan.'
                : 'Choose your preferred language to display website content. Changes will be applied instantly.'}
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <Card className="border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Globe className="h-6 w-6 text-primary" />
                      {t.language}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {language === 'id'
                        ? 'Bahasa saat ini'
                        : 'Current language'}: {languages.find((l) => l.code === language)?.name}
                    </CardDescription>
                  </div>
                  <div className="text-4xl">
                    {languages.find((l) => l.code === language)?.flag}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {languages.map((lang) => {
                    const isActive = language === lang.code;

                    return (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={cn(
                          'relative p-6 rounded-xl border-2 transition-all hover:scale-105 text-left group',
                          isActive
                            ? 'border-primary bg-primary/5 shadow-lg ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/50 hover:bg-accent'
                        )}
                      >
                        <div className="flex items-start gap-4">
                          <span className="text-4xl">{lang.flag}</span>
                          <div className="flex-1">
                            <div className="font-semibold text-lg mb-1">{lang.name}</div>
                            <div className="text-sm text-muted-foreground mb-2">{lang.nativeName}</div>
                            <div className="text-xs font-mono text-muted-foreground/70">
                              {lang.code.toUpperCase()}
                            </div>
                          </div>
                        </div>
                        {isActive && (
                          <div className="absolute top-3 right-3">
                            <div className="bg-primary text-primary-foreground rounded-full p-1.5 shadow-lg">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                        {!isActive && (
                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-muted text-muted-foreground rounded-full p-1.5">
                              <Eye className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Theme Selection Section */}
      <section className="py-12 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
              <Palette className="h-5 w-5 text-primary" />
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {t.selectTheme}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {language === 'id'
                ? 'Pilih tema yang sesuai dengan selera Anda. Setiap tema memiliki palet warna yang unik dan menarik.'
                : 'Choose a theme that matches your taste. Each theme has a unique and attractive color palette.'}
            </p>
          </div>

          <div className="max-w-6xl mx-auto">
            <Card className="border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Palette className="h-6 w-6 text-primary" />
                      {t.theme}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {language === 'id' ? 'Tema saat ini' : 'Current theme'}: {themeConfigs[theme].name}
                    </CardDescription>
                  </div>
                  <div
                    className="w-16 h-16 rounded-full border-4 shadow-lg"
                    style={{
                      backgroundColor: themeConfigs[theme].primary,
                      borderColor: themeConfigs[theme].foreground,
                    }}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {themes.map((themeOption) => {
                    const config = themeConfigs[themeOption.value];
                    const isActive = theme === themeOption.value;
                    const Icon = themeOption.icon;

                    return (
                      <button
                        key={themeOption.value}
                        onClick={() => setTheme(themeOption.value)}
                        className={cn(
                          'relative p-6 rounded-xl border-2 transition-all hover:scale-105 group',
                          isActive
                            ? 'border-primary shadow-lg ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/50'
                        )}
                        style={{
                          backgroundColor: config.background,
                          color: config.foreground,
                        }}
                      >
                        <div className="flex flex-col items-center gap-4">
                          <div className="relative">
                            <div
                              className="w-20 h-20 rounded-full border-4 shadow-lg transition-transform group-hover:scale-110"
                              style={{
                                backgroundColor: config.primary,
                                borderColor: config.foreground,
                              }}
                            />
                            <div className="absolute -bottom-1 -right-1 bg-background/80 backdrop-blur-sm rounded-full p-1.5 border-2 border-foreground/20">
                              <Icon className="h-4 w-4" style={{ color: config.primary }} />
                            </div>
                          </div>
                          <div className="text-center">
                            <span className="text-lg font-semibold block mb-1">{config.name}</span>
                            <span className="text-xs opacity-70">{themeOption.description}</span>
                          </div>
                        </div>
                        {isActive && (
                          <div className="absolute top-3 right-3">
                            <div
                              className="rounded-full p-1.5 shadow-lg"
                              style={{
                                backgroundColor: config.primary,
                                color: config.background,
                              }}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                        {!isActive && (
                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-muted/50 backdrop-blur-sm text-muted-foreground rounded-full p-1.5">
                              <Eye className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">{t.features.title}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {language === 'id'
                ? 'Nikmati berbagai fitur yang tersedia untuk meningkatkan pengalaman Anda'
                : 'Enjoy various available features to enhance your experience'}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group hover:shadow-lg transition-all hover:scale-105 border-2">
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

      {/* Preview Section */}
      <section className="py-12 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {language === 'id' ? 'Pratinjau Tema' : 'Theme Preview'}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {language === 'id'
                ? 'Lihat bagaimana tema terlihat di berbagai komponen'
                : 'See how the theme looks across various components'}
            </p>
          </div>
          <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  {language === 'id' ? 'Komponen Utama' : 'Main Components'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full">Primary Button</Button>
                <Button variant="outline" className="w-full">Outline Button</Button>
                <Button variant="secondary" className="w-full">Secondary Button</Button>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">
                    {language === 'id'
                      ? 'Ini adalah contoh teks dalam area muted'
                      : 'This is sample text in a muted area'}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  {language === 'id' ? 'Informasi Tema' : 'Theme Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {language === 'id' ? 'Tema Aktif' : 'Active Theme'}
                    </span>
                    <span className="font-semibold">{themeConfigs[theme].name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {language === 'id' ? 'Bahasa Aktif' : 'Active Language'}
                    </span>
                    <span className="font-semibold">
                      {languages.find((l) => l.code === language)?.name}
                    </span>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex gap-2">
                    <div
                      className="flex-1 h-12 rounded-lg"
                      style={{ backgroundColor: themeConfigs[theme].primary }}
                    />
                    <div
                      className="flex-1 h-12 rounded-lg border-2"
                      style={{
                        backgroundColor: themeConfigs[theme].background,
                        borderColor: themeConfigs[theme].foreground,
                      }}
                    />
                    <div
                      className="flex-1 h-12 rounded-lg"
                      style={{ backgroundColor: themeConfigs[theme].foreground }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    {language === 'id' ? 'Palet Warna Tema' : 'Theme Color Palette'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <Card className="border-primary/50 bg-gradient-to-br from-primary/10 to-primary/5 max-w-4xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="mb-4 text-3xl md:text-4xl flex items-center justify-center gap-2">
                <Sparkles className="h-8 w-8 text-primary" />
                {language === 'id' ? 'Siap Memulai?' : 'Ready to Start?'}
              </CardTitle>
              <CardDescription className="text-lg">
                {language === 'id'
                  ? 'Pengaturan Anda telah disimpan. Mulai jelajahi fitur-fitur menarik lainnya!'
                  : 'Your settings have been saved. Start exploring other exciting features!'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-4">
              <Link href="/">
                <Button size="lg" className="group">
                  {language === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline">
                  {t.getStarted}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

