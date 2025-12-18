export type Language = 'id' | 'en' | 'es' | 'fr' | 'de' | 'ja';

export interface Translations {
  welcome: string;
  subtitle: string;
  features: string;
  getStarted: string;
  learnMore: string;
  technology: string;
  builtWith: string;
  theme: string;
  language: string;
  selectTheme: string;
  selectLanguage: string;
  hero: {
    title: string;
    description: string;
    cta: string;
  };
  features: {
    title: string;
    items: {
      title: string;
      description: string;
    }[];
  };
  stats: {
    title: string;
    items: {
      label: string;
      value: string;
    }[];
  };
}

export const translations: Record<Language, Translations> = {
  id: {
    welcome: 'Selamat Datang',
    subtitle: 'Aplikasi belajar Next.js dengan CRUD dan Zustand Store',
    features: 'Fitur',
    getStarted: 'Mulai',
    learnMore: 'Pelajari Lebih Lanjut',
    technology: 'Teknologi',
    builtWith: 'Dibangun Dengan',
    theme: 'Tema',
    language: 'Bahasa',
    selectTheme: 'Pilih Tema',
    selectLanguage: 'Pilih Bahasa',
    hero: {
      title: 'Platform Pembelajaran Next.js Modern',
      description: 'Jelajahi berbagai fitur canggih dengan Next.js, TypeScript, dan Zustand untuk membangun aplikasi web yang powerful dan scalable.',
      cta: 'Mulai Eksplorasi',
    },
    features: {
      title: 'Fitur Unggulan',
      items: [
        {
          title: 'Multi-Language Support',
          description: 'Dukungan berbagai bahasa untuk pengalaman pengguna yang lebih baik',
        },
        {
          title: 'Theme Customization',
          description: 'Pilih dari berbagai tema yang tersedia sesuai preferensi Anda',
        },
        {
          title: 'Modern UI/UX',
          description: 'Desain yang modern dan responsif dengan shadcn/ui components',
        },
        {
          title: 'State Management',
          description: 'Pengelolaan state yang efisien dengan Zustand',
        },
      ],
    },
    stats: {
      title: 'Statistik',
      items: [
        { label: 'Komponen', value: '50+' },
        { label: 'Halaman', value: '20+' },
        { label: 'Fitur', value: '15+' },
        { label: 'Bahasa', value: '6' },
      ],
    },
  },
  en: {
    welcome: 'Welcome',
    subtitle: 'Next.js learning application with CRUD and Zustand Store',
    features: 'Features',
    getStarted: 'Get Started',
    learnMore: 'Learn More',
    technology: 'Technology',
    builtWith: 'Built With',
    theme: 'Theme',
    language: 'Language',
    selectTheme: 'Select Theme',
    selectLanguage: 'Select Language',
    hero: {
      title: 'Modern Next.js Learning Platform',
      description: 'Explore various advanced features with Next.js, TypeScript, and Zustand to build powerful and scalable web applications.',
      cta: 'Start Exploring',
    },
    features: {
      title: 'Key Features',
      items: [
        {
          title: 'Multi-Language Support',
          description: 'Support for multiple languages for a better user experience',
        },
        {
          title: 'Theme Customization',
          description: 'Choose from various available themes according to your preferences',
        },
        {
          title: 'Modern UI/UX',
          description: 'Modern and responsive design with shadcn/ui components',
        },
        {
          title: 'State Management',
          description: 'Efficient state management with Zustand',
        },
      ],
    },
    stats: {
      title: 'Statistics',
      items: [
        { label: 'Components', value: '50+' },
        { label: 'Pages', value: '20+' },
        { label: 'Features', value: '15+' },
        { label: 'Languages', value: '6' },
      ],
    },
  },
  es: {
    welcome: 'Bienvenido',
    subtitle: 'Aplicación de aprendizaje Next.js con CRUD y Zustand Store',
    features: 'Características',
    getStarted: 'Comenzar',
    learnMore: 'Aprender Más',
    technology: 'Tecnología',
    builtWith: 'Construido Con',
    theme: 'Tema',
    language: 'Idioma',
    selectTheme: 'Seleccionar Tema',
    selectLanguage: 'Seleccionar Idioma',
    hero: {
      title: 'Plataforma de Aprendizaje Next.js Moderna',
      description: 'Explora varias características avanzadas con Next.js, TypeScript y Zustand para construir aplicaciones web potentes y escalables.',
      cta: 'Comenzar Exploración',
    },
    features: {
      title: 'Características Principales',
      items: [
        {
          title: 'Soporte Multi-Idioma',
          description: 'Soporte para múltiples idiomas para una mejor experiencia de usuario',
        },
        {
          title: 'Personalización de Tema',
          description: 'Elige entre varios temas disponibles según tus preferencias',
        },
        {
          title: 'UI/UX Moderno',
          description: 'Diseño moderno y responsivo con componentes shadcn/ui',
        },
        {
          title: 'Gestión de Estado',
          description: 'Gestión eficiente del estado con Zustand',
        },
      ],
    },
    stats: {
      title: 'Estadísticas',
      items: [
        { label: 'Componentes', value: '50+' },
        { label: 'Páginas', value: '20+' },
        { label: 'Características', value: '15+' },
        { label: 'Idiomas', value: '6' },
      ],
    },
  },
  fr: {
    welcome: 'Bienvenue',
    subtitle: 'Application d\'apprentissage Next.js avec CRUD et Zustand Store',
    features: 'Fonctionnalités',
    getStarted: 'Commencer',
    learnMore: 'En Savoir Plus',
    technology: 'Technologie',
    builtWith: 'Construit Avec',
    theme: 'Thème',
    language: 'Langue',
    selectTheme: 'Sélectionner le Thème',
    selectLanguage: 'Sélectionner la Langue',
    hero: {
      title: 'Plateforme d\'Apprentissage Next.js Moderne',
      description: 'Explorez diverses fonctionnalités avancées avec Next.js, TypeScript et Zustand pour créer des applications web puissantes et évolutives.',
      cta: 'Commencer l\'Exploration',
    },
    features: {
      title: 'Fonctionnalités Clés',
      items: [
        {
          title: 'Support Multi-Langue',
          description: 'Support pour plusieurs langues pour une meilleure expérience utilisateur',
        },
        {
          title: 'Personnalisation du Thème',
          description: 'Choisissez parmi divers thèmes disponibles selon vos préférences',
        },
        {
          title: 'UI/UX Moderne',
          description: 'Design moderne et responsive avec des composants shadcn/ui',
        },
        {
          title: 'Gestion d\'État',
          description: 'Gestion efficace de l\'état avec Zustand',
        },
      ],
    },
    stats: {
      title: 'Statistiques',
      items: [
        { label: 'Composants', value: '50+' },
        { label: 'Pages', value: '20+' },
        { label: 'Fonctionnalités', value: '15+' },
        { label: 'Langues', value: '6' },
      ],
    },
  },
  de: {
    welcome: 'Willkommen',
    subtitle: 'Next.js Lernanwendung mit CRUD und Zustand Store',
    features: 'Funktionen',
    getStarted: 'Loslegen',
    learnMore: 'Mehr Erfahren',
    technology: 'Technologie',
    builtWith: 'Erstellt Mit',
    theme: 'Thema',
    language: 'Sprache',
    selectTheme: 'Thema Auswählen',
    selectLanguage: 'Sprache Auswählen',
    hero: {
      title: 'Moderne Next.js Lernplattform',
      description: 'Erkunden Sie verschiedene erweiterte Funktionen mit Next.js, TypeScript und Zustand, um leistungsstarke und skalierbare Webanwendungen zu erstellen.',
      cta: 'Erkundung Beginnen',
    },
    features: {
      title: 'Hauptfunktionen',
      items: [
        {
          title: 'Mehrsprachige Unterstützung',
          description: 'Unterstützung für mehrere Sprachen für ein besseres Benutzererlebnis',
        },
        {
          title: 'Themenanpassung',
          description: 'Wählen Sie aus verschiedenen verfügbaren Themen nach Ihren Präferenzen',
        },
        {
          title: 'Moderne UI/UX',
          description: 'Modernes und responsives Design mit shadcn/ui-Komponenten',
        },
        {
          title: 'Zustandsverwaltung',
          description: 'Effiziente Zustandsverwaltung mit Zustand',
        },
      ],
    },
    stats: {
      title: 'Statistiken',
      items: [
        { label: 'Komponenten', value: '50+' },
        { label: 'Seiten', value: '20+' },
        { label: 'Funktionen', value: '15+' },
        { label: 'Sprachen', value: '6' },
      ],
    },
  },
  ja: {
    welcome: 'ようこそ',
    subtitle: 'CRUDとZustand Storeを使用したNext.js学習アプリケーション',
    features: '機能',
    getStarted: '始める',
    learnMore: '詳細を見る',
    technology: 'テクノロジー',
    builtWith: '構築技術',
    theme: 'テーマ',
    language: '言語',
    selectTheme: 'テーマを選択',
    selectLanguage: '言語を選択',
    hero: {
      title: 'モダンなNext.js学習プラットフォーム',
      description: 'Next.js、TypeScript、Zustandを使用して、強力でスケーラブルなWebアプリケーションを構築するためのさまざまな高度な機能を探索します。',
      cta: '探索を開始',
    },
    features: {
      title: '主な機能',
      items: [
        {
          title: '多言語サポート',
          description: 'より良いユーザー体験のための複数言語サポート',
        },
        {
          title: 'テーマカスタマイズ',
          description: '好みに応じて利用可能なさまざまなテーマから選択',
        },
        {
          title: 'モダンなUI/UX',
          description: 'shadcn/uiコンポーネントを使用したモダンでレスポンシブなデザイン',
        },
        {
          title: '状態管理',
          description: 'Zustandによる効率的な状態管理',
        },
      ],
    },
    stats: {
      title: '統計',
      items: [
        { label: 'コンポーネント', value: '50+' },
        { label: 'ページ', value: '20+' },
        { label: '機能', value: '15+' },
        { label: '言語', value: '6' },
      ],
    },
  },
};

export function getTranslation(language: Language): Translations {
  return translations[language];
}

