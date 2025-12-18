'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ListTodo, BarChart3, Home, Package, KanbanSquare, Table2, TrendingUp, FileText, Workflow, Calendar, Palette, MessageCircle, Folder, Sparkles, Settings, Lock, Target, BookOpen, Heart, Clock, StickyNote, Ruler, Timer, TrendingDown, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const menuItems = [
  {
    title: 'Home',
    href: '/',
    icon: Home,
  },
  {
    title: 'Todo List',
    href: '/todos',
    icon: ListTodo,
  },
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
  },
  {
    title: 'Analytics',
    href: '/analytics',
    icon: TrendingUp,
  },
  {
    title: 'Notes Keuangan',
    href: '/financial-notes',
    icon: Wallet,
  },
  {
    title: 'Password',
    href: '/password-manager',
    icon: Lock,
  },
  {
    title: 'Habit',
    href: '/habit-tracker',
    icon: TrendingDown,
  },
  {
    title: 'Goal',
    href: '/goal-tracker',
    icon: Target,
  },
  {
    title: 'Journal',
    href: '/journal',
    icon: BookOpen,
  },
  {
    title: 'Health',
    href: '/health-tracker',
    icon: Heart,
  },
  {
    title: 'Time',
    href: '/time-tracker',
    icon: Clock,
  },
  {
    title: 'Notes',
    href: '/quick-notes',
    icon: StickyNote,
  },
  {
    title: 'Converter',
    href: '/unit-converter',
    icon: Ruler,
  },
  {
    title: 'Pomodoro',
    href: '/pomodoro',
    icon: Timer,
  },
  {
    title: 'Products',
    href: '/products',
    icon: Package,
  },
  {
    title: 'Kanban',
    href: '/kanban',
    icon: KanbanSquare,
  },
  {
    title: 'Data Table',
    href: '/data-table',
    icon: Table2,
  },
  {
    title: 'Form Builder',
    href: '/form-builder',
    icon: FileText,
  },
  {
    title: 'Workflow',
    href: '/workflow-builder',
    icon: Workflow,
  },
  {
    title: 'Calendar',
    href: '/calendar',
    icon: Calendar,
  },
  {
    title: 'Drawing',
    href: '/drawing',
    icon: Palette,
  },
  {
    title: 'Chat',
    href: '/chat',
    icon: MessageCircle,
  },
  {
    title: 'Files',
    href: '/file-manager',
    icon: Folder,
  },
  {
    title: 'Landing',
    href: '/landing',
    icon: Sparkles,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-card z-20">
      <div className="flex items-center h-16 overflow-x-auto scrollbar-hide">
        <div className="flex items-center min-w-max px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));

            return (
              <Link key={item.href} href={item.href} className="shrink-0">
                <Button
                  variant="ghost"
                  className={cn(
                    'flex-col h-16 w-20 gap-1 px-2',
                    isActive && 'bg-primary text-primary-foreground'
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="text-xs whitespace-nowrap">{item.title}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

