import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { 
  ListTodo, BarChart3, ArrowRight, Package, KanbanSquare, Table2, FileText, Workflow, 
  TrendingUp, Calendar, Palette, MessageCircle, Folder, Code, Globe, Image as ImageIcon, 
  Terminal, Wallet, Lock, Target, BookOpen, Heart, Clock, StickyNote, Ruler, Timer, 
  TrendingDown, DollarSign, ChefHat, Plane, Users, QrCode, FileCode, Palette as PaletteIcon,
  Sparkles, Settings
} from 'lucide-react';

const menuItems = [
  {
    title: 'Todo List',
    href: '/todos',
    icon: ListTodo,
    description: 'Kelola tugas Anda dengan fitur CRUD lengkap menggunakan Zustand store',
    features: ['Create, Read, Update, Delete', 'Toggle status selesai', 'Statistik real-time', 'UI dengan shadcn/ui'],
  },
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
    description: 'Lihat analitik dan statistik dari todo list Anda dengan chart interaktif',
    features: ['Grafik todo per hari', 'Filter berdasarkan periode', 'Statistik lengkap', 'Visualisasi data'],
  },
  {
    title: 'Analytics',
    href: '/analytics',
    icon: TrendingUp,
    description: 'Dashboard analitik dengan visualisasi data real-time, multiple chart types, dan export functionality',
    features: ['Multiple chart types', 'Filter berdasarkan time range', 'Auto refresh & settings', 'Export data ke CSV'],
  },
  {
    title: 'Notes Keuangan',
    href: '/financial-notes',
    icon: Wallet,
    description: 'Kelola catatan keuangan dengan tracking transaksi dan budget',
    features: ['Tracking transaksi', 'Budget management', 'Kategori pengeluaran', 'Statistik keuangan'],
  },
  {
    title: 'Password Manager',
    href: '/password-manager',
    icon: Lock,
    description: 'Kelola semua password Anda dengan aman di satu tempat',
    features: ['Penyimpanan aman', 'Show/hide password', 'Copy to clipboard', 'Search & filter'],
  },
  {
    title: 'Habit Tracker',
    href: '/habit-tracker',
    icon: TrendingDown,
    description: 'Lacak kebiasaan harian Anda dan bangun streak yang konsisten',
    features: ['Weekly calendar view', 'Streak tracking', 'Progress statistics', 'Custom colors & icons'],
  },
  {
    title: 'Goal Tracker',
    href: '/goal-tracker',
    icon: Target,
    description: 'Tetapkan dan lacak tujuan Anda dengan milestones yang jelas',
    features: ['Progress tracking', 'Milestones', 'Status management', 'Filter by status'],
  },
  {
    title: 'Journal',
    href: '/journal',
    icon: BookOpen,
    description: 'Tulis jurnal harian Anda untuk merefleksikan hari dan perasaan',
    features: ['Mood tracking', 'Tags system', 'Search & filter', 'Mood statistics'],
  },
  {
    title: 'Health Tracker',
    href: '/health-tracker',
    icon: Heart,
    description: 'Lacak kesehatan dan kebugaran Anda setiap hari',
    features: ['Multiple health types', 'Weekly statistics', 'Overview dashboard', 'Trend tracking'],
  },
  {
    title: 'Time Tracker',
    href: '/time-tracker',
    icon: Clock,
    description: 'Lacak waktu yang Anda habiskan untuk berbagai aktivitas',
    features: ['Live timer', 'Category & tags', 'Daily statistics', 'Category statistics'],
  },
  {
    title: 'Quick Notes',
    href: '/quick-notes',
    icon: StickyNote,
    description: 'Catatan cepat dan mudah untuk ide, reminder, atau apapun yang perlu diingat',
    features: ['Color-coded notes', 'Pin/unpin', 'Search & filter', 'Quick access'],
  },
  {
    title: 'Unit Converter',
    href: '/unit-converter',
    icon: Ruler,
    description: 'Konversi berbagai satuan dengan mudah dan akurat',
    features: ['Length, Weight, Temperature', 'Volume, Time', 'Real-time conversion', 'Multiple units'],
  },
  {
    title: 'Pomodoro Timer',
    href: '/pomodoro',
    icon: Timer,
    description: 'Teknik manajemen waktu untuk meningkatkan produktivitas',
    features: ['Work/break sessions', 'Customizable durations', 'Progress circle', 'Session tracking'],
  },
  {
    title: 'Expense Tracker',
    href: '/expense-tracker',
    icon: DollarSign,
    description: 'Lacak pengeluaran Anda dengan detail kategori dan analisis',
    features: ['Category tracking', 'Monthly statistics', 'Search & filter', 'Expense analysis'],
  },
  {
    title: 'Recipe Manager',
    href: '/recipe-manager',
    icon: ChefHat,
    description: 'Simpan dan kelola resep masakan favorit Anda',
    features: ['Ingredients & instructions', 'Prep & cook time', 'Difficulty levels', 'Categories & tags'],
  },
  {
    title: 'Book Library',
    href: '/book-library',
    icon: BookOpen,
    description: 'Kelola koleksi buku yang Anda baca dengan rating dan review',
    features: ['Reading status', 'Rating & review', 'Genre tracking', 'Reading statistics'],
  },
  {
    title: 'Travel Planner',
    href: '/travel-planner',
    icon: Plane,
    description: 'Rencanakan perjalanan Anda dengan detail aktivitas dan akomodasi',
    features: ['Trip planning', 'Activities & accommodations', 'Expense tracking', 'Status management'],
  },
  {
    title: 'Expense Splitter',
    href: '/expense-splitter',
    icon: Users,
    description: 'Bagi tagihan dengan teman secara adil dan otomatis',
    features: ['Group expenses', 'Automatic calculation', 'Settlement suggestions', 'Balance tracking'],
  },
  {
    title: 'QR Code Generator',
    href: '/qr-generator',
    icon: QrCode,
    description: 'Generate QR code untuk URL, teks, atau data lainnya',
    features: ['Multiple QR types', 'Customizable design', 'Download QR code', 'Scan preview'],
  },
  {
    title: 'Markdown Editor',
    href: '/markdown-editor',
    icon: FileCode,
    description: 'Editor markdown dengan live preview dan syntax highlighting',
    features: ['Live preview', 'Syntax highlighting', 'Export options', 'Multiple themes'],
  },
  {
    title: 'Color Palette',
    href: '/color-palette',
    icon: PaletteIcon,
    description: 'Generator palet warna untuk desain Anda',
    features: ['Color generation', 'Palette export', 'Color picker', 'Harmony modes'],
  },
  {
    title: 'Products',
    href: '/products',
    icon: Package,
    description: 'Kelola produk dengan CRUD lengkap, filter, search, dan state management advanced',
    features: ['Create, Read, Update, Delete', 'Filter & Search produk', 'Kategori & sorting', 'Statistik inventori'],
  },
  {
    title: 'Kanban Board',
    href: '/kanban',
    icon: KanbanSquare,
    description: 'Advanced task management dengan drag & drop, priority, labels, dan assignees',
    features: ['Drag & Drop tasks', 'Priority & Labels', 'Assignees & Due dates', 'Comments & Activity'],
  },
  {
    title: 'Data Table',
    href: '/data-table',
    icon: Table2,
    description: 'Tabel data enterprise-grade dengan fitur lengkap untuk interview senior developer',
    features: ['Multi-column sorting & filtering', 'Server-side pagination', 'Column visibility', 'Export to CSV'],
  },
  {
    title: 'Form Builder',
    href: '/form-builder',
    icon: FileText,
    description: 'Advanced form builder dengan drag & drop, multiple field types, validation, dan analytics',
    features: ['Drag & Drop Form Builder', '30+ Field Types', 'Validation Rules', 'Form Submissions Management'],
  },
  {
    title: 'Workflow Builder',
    href: '/workflow-builder',
    icon: Workflow,
    description: 'Visual workflow builder dengan drag & drop nodes, automation, dan execution engine',
    features: ['Visual Workflow Builder', '11+ Node Types', 'Drag & Drop Nodes', 'Workflow Execution Engine'],
  },
  {
    title: 'Calendar & Events',
    href: '/calendar',
    icon: Calendar,
    description: 'Advanced calendar system dengan multiple views, recurring events, reminders, dan category management',
    features: ['Multiple Views', 'Create, Edit, Delete Events', 'Recurring Events', 'Event Categories'],
  },
  {
    title: 'Drawing Editor',
    href: '/drawing',
    icon: Palette,
    description: 'Advanced canvas drawing editor dengan berbagai tools, layers management, dan fitur seperti Figma',
    features: ['Multiple Drawing Tools', 'Layers Management', 'Color Picker', 'Undo/Redo'],
  },
  {
    title: 'Chat',
    href: '/chat',
    icon: MessageCircle,
    description: 'Advanced chat system dengan real-time messaging, typing indicators, online status, dan file sharing',
    features: ['Direct & Group Chat', 'Real-time Messaging', 'Typing Indicators', 'File & Image Sharing'],
  },
  {
    title: 'File Manager',
    href: '/file-manager',
    icon: Folder,
    description: 'Advanced file management system dengan upload, download, preview, drag & drop, dan folder organization',
    features: ['Upload & Download Files', 'Drag & Drop Support', 'Folder Organization', 'File Preview'],
  },
  {
    title: 'Code Editor',
    href: '/code-editor',
    icon: Code,
    description: 'Advanced code editor dengan multi-file support, syntax highlighting, dan export functionality',
    features: ['Multi-file Editor', 'Multiple Language Support', 'Auto Save & Export', 'Customizable Settings'],
  },
  {
    title: 'API Tester',
    href: '/api-tester',
    icon: Globe,
    description: 'Postman-like API testing tool dengan support untuk semua HTTP methods dan custom headers',
    features: ['All HTTP Methods', 'Custom Headers', 'Request Body Editor', 'Response Viewer'],
  },
  {
    title: 'Image Editor',
    href: '/image-editor',
    icon: ImageIcon,
    description: 'Image manipulation tool dengan filters, adjustments, dan transform operations',
    features: ['Brightness, Contrast, Saturation', 'Blur & Rotation', 'Scale & Transform', 'Export Edited Images'],
  },
  {
    title: 'Terminal',
    href: '/terminal',
    icon: Terminal,
    description: 'Web-based terminal dengan command execution, history, dan interactive shell',
    features: ['Command Execution', 'Command History', 'Multiple Built-in Commands', 'Interactive Shell'],
  },
  {
    title: 'Landing',
    href: '/landing',
    icon: Sparkles,
    description: 'Landing page dengan tema modern dan responsive design',
    features: ['Modern Design', 'Responsive Layout', 'Theme Support', 'Multi-language'],
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'Pengaturan aplikasi dan preferensi pengguna',
    features: ['Theme Settings', 'Language Settings', 'Preferences', 'Account Management'],
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Selamat Datang! 👋
          </h1>
          <p className="text-lg text-muted-foreground">
            Aplikasi belajar Next.js dengan CRUD dan Zustand Store - {menuItems.length} Fitur Tersedia
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.href} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    {item.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5 mb-4 text-xs text-muted-foreground">
                    {item.features.slice(0, 4).map((feature, idx) => (
                      <li key={idx}>✓ {feature}</li>
                    ))}
                  </ul>
                  <Link href={item.href}>
                    <Button className="w-full" size="sm">
                      Buka {item.title}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Teknologi yang Digunakan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="font-semibold mb-1">Next.js</p>
                <p className="text-muted-foreground">Framework React</p>
              </div>
              <div>
                <p className="font-semibold mb-1">Zustand</p>
                <p className="text-muted-foreground">State Management</p>
              </div>
              <div>
                <p className="font-semibold mb-1">shadcn/ui</p>
                <p className="text-muted-foreground">UI Components</p>
              </div>
              <div>
                <p className="font-semibold mb-1">TypeScript</p>
                <p className="text-muted-foreground">Type Safety</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
