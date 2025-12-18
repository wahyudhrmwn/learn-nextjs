import { create } from 'zustand';
import { format, isSameDay } from 'date-fns';

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: string;
  tags: string[];
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface JournalState {
  entries: JournalEntry[];
  selectedDate: Date | null;
  searchQuery: string;
  selectedMood: string | null;
  selectedTag: string | null;

  addEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteEntry: (id: string) => void;
  setSelectedDate: (date: Date | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedMood: (mood: string | null) => void;
  setSelectedTag: (tag: string | null) => void;
  getEntryByDate: (date: Date) => JournalEntry | undefined;
  getFilteredEntries: () => JournalEntry[];
  getAllTags: () => string[];
  getMoodStats: () => Record<string, number>;
}

const moods = ['😊', '😢', '😡', '😴', '😍', '🤔', '😌', '😎'];

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  selectedDate: null,
  searchQuery: '',
  selectedMood: null,
  selectedTag: null,

  addEntry: (entry) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      entries: [...state.entries, newEntry],
    }));
  },

  updateEntry: (id, updates) => {
    set((state) => ({
      entries: state.entries.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: new Date() } : e
      ),
    }));
  },

  deleteEntry: (id) => {
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
    }));
  },

  setSelectedDate: (date) => {
    set({ selectedDate: date });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedMood: (mood) => {
    set({ selectedMood: mood });
  },

  setSelectedTag: (tag) => {
    set({ selectedTag: tag });
  },

  getEntryByDate: (date) => {
    const { entries } = get();
    return entries.find((e) => isSameDay(new Date(e.date), date));
  },

  getFilteredEntries: () => {
    const { entries, searchQuery, selectedMood, selectedTag } = get();
    let filtered = [...entries];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.content.toLowerCase().includes(query)
      );
    }

    if (selectedMood) {
      filtered = filtered.filter((e) => e.mood === selectedMood);
    }

    if (selectedTag) {
      filtered = filtered.filter((e) => e.tags.includes(selectedTag));
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getAllTags: () => {
    const { entries } = get();
    const tagSet = new Set<string>();
    entries.forEach((e) => {
      e.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  },

  getMoodStats: () => {
    const { entries } = get();
    const stats: Record<string, number> = {};
    entries.forEach((e) => {
      stats[e.mood] = (stats[e.mood] || 0) + 1;
    });
    return stats;
  },
}));

