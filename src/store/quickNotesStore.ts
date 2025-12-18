import { create } from 'zustand';

export interface QuickNote {
  id: string;
  content: string;
  color: string;
  pinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface QuickNotesState {
  notes: QuickNote[];
  searchQuery: string;
  filterColor: string | null;
  showPinnedOnly: boolean;

  addNote: (content: string, color: string) => void;
  updateNote: (id: string, content: string) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterColor: (color: string | null) => void;
  setShowPinnedOnly: (show: boolean) => void;
  getFilteredNotes: () => QuickNote[];
}

const defaultColors = [
  '#fef3c7', // yellow
  '#dbeafe', // blue
  '#d1fae5', // green
  '#fce7f3', // pink
  '#e9d5ff', // purple
  '#fed7aa', // orange
];

export const useQuickNotesStore = create<QuickNotesState>((set, get) => ({
  notes: [],
  searchQuery: '',
  filterColor: null,
  showPinnedOnly: false,

  addNote: (content, color) => {
    const newNote: QuickNote = {
      id: Date.now().toString(),
      content,
      color: color || defaultColors[Math.floor(Math.random() * defaultColors.length)],
      pinned: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      notes: [newNote, ...state.notes],
    }));
  },

  updateNote: (id, content) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, content, updatedAt: new Date() } : n
      ),
    }));
  },

  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }));
  },

  togglePin: (id) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      ),
    }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setFilterColor: (color) => {
    set({ filterColor: color });
  },

  setShowPinnedOnly: (show) => {
    set({ showPinnedOnly: show });
  },

  getFilteredNotes: () => {
    const { notes, searchQuery, filterColor, showPinnedOnly } = get();
    let filtered = [...notes];

    if (showPinnedOnly) {
      filtered = filtered.filter((n) => n.pinned);
    }

    if (filterColor) {
      filtered = filtered.filter((n) => n.color === filterColor);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((n) => n.content.toLowerCase().includes(query));
    }

    // Sort: pinned first, then by updated date
    return filtered.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  },
}));

