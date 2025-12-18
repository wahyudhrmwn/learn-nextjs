'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ListTodo, BarChart3, Home, Package, KanbanSquare, Table2, TrendingUp, FileText, Workflow, Calendar, Palette, MessageCircle, Bell, Folder, Code, Globe, Image as ImageIcon, Terminal, Sparkles, Settings, Wallet, Lock, Target, BookOpen, Heart, Clock, StickyNote, Ruler, Timer, TrendingDown, DollarSign, ChefHat, Plane, Users, QrCode, FileCode, Palette as PaletteIcon } from 'lucide-react';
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
    title: 'Password Manager',
    href: '/password-manager',
    icon: Lock,
  },
  {
    title: 'Habit Tracker',
    href: '/habit-tracker',
    icon: TrendingDown,
  },
  {
    title: 'Goal Tracker',
    href: '/goal-tracker',
    icon: Target,
  },
  {
    title: 'Journal',
    href: '/journal',
    icon: BookOpen,
  },
  {
    title: 'Health Tracker',
    href: '/health-tracker',
    icon: Heart,
  },
  {
    title: 'Time Tracker',
    href: '/time-tracker',
    icon: Clock,
  },
  {
    title: 'Quick Notes',
    href: '/quick-notes',
    icon: StickyNote,
  },
  {
    title: 'Unit Converter',
    href: '/unit-converter',
    icon: Ruler,
  },
  {
    title: 'Pomodoro Timer',
    href: '/pomodoro',
    icon: Timer,
  },
  {
    title: 'Expense Tracker',
    href: '/expense-tracker',
    icon: DollarSign,
  },
  {
    title: 'Recipe Manager',
    href: '/recipe-manager',
    icon: ChefHat,
  },
  {
    title: 'Book Library',
    href: '/book-library',
    icon: BookOpen,
  },
  {
    title: 'Travel Planner',
    href: '/travel-planner',
    icon: Plane,
  },
  {
    title: 'Expense Splitter',
    href: '/expense-splitter',
    icon: Users,
  },
  {
    title: 'QR Code Generator',
    href: '/qr-generator',
    icon: QrCode,
  },
  {
    title: 'Markdown Editor',
    href: '/markdown-editor',
    icon: FileCode,
  },
  {
    title: 'Color Palette',
    href: '/color-palette',
    icon: PaletteIcon,
  },
  {
    title: 'Products',
    href: '/products',
    icon: Package,
  },
  {
    title: 'Kanban Board',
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
    title: 'Workflow Builder',
    href: '/workflow-builder',
    icon: Workflow,
  },
  {
    title: 'Calendar & Events',
    href: '/calendar',
    icon: Calendar,
  },
  {
    title: 'Drawing Editor',
    href: '/drawing',
    icon: Palette,
  },
  {
    title: 'Chat',
    href: '/chat',
    icon: MessageCircle,
  },
  {
    title: 'File Manager',
    href: '/file-manager',
    icon: Folder,
  },
  {
    title: 'Code Editor',
    href: '/code-editor',
    icon: Code,
  },
  {
    title: 'API Tester',
    href: '/api-tester',
    icon: Globe,
  },
  {
    title: 'Image Editor',
    href: '/image-editor',
    icon: ImageIcon,
  },
  {
    title: 'Terminal',
    href: '/terminal',
    icon: Terminal,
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

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 border-r bg-card z-10">
      <div className="flex h-full flex-col w-full">
        {/* Header */}
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Learn Next.js</h2>
          <p className="text-sm text-muted-foreground">CRUD & Zustand</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));

            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? 'default' : 'ghost'}
                  className={cn(
                    'w-full justify-start gap-3',
                    isActive && 'bg-primary text-primary-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.title}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <p className="text-xs text-muted-foreground text-center">
            © 2024 Learning Project
          </p>
        </div>
      </div>
    </aside>
  );
}

