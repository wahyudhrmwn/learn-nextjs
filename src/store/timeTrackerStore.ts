import { create } from 'zustand';
import { format, isSameDay } from 'date-fns';

export interface TimeEntry {
  id: string;
  task: string;
  category: string;
  startTime: Date;
  endTime: Date | null;
  duration: number; // in minutes
  description: string;
  tags: string[];
}

interface TimeTrackerState {
  entries: TimeEntry[];
  activeEntry: TimeEntry | null;
  selectedDate: Date;
  filterCategory: string | null;
  filterTag: string | null;

  startTracking: (task: string, category: string, description: string, tags: string[]) => void;
  stopTracking: () => void;
  addEntry: (entry: Omit<TimeEntry, 'id'>) => void;
  updateEntry: (id: string, updates: Partial<TimeEntry>) => void;
  deleteEntry: (id: string) => void;
  setSelectedDate: (date: Date) => void;
  setFilterCategory: (category: string | null) => void;
  setFilterTag: (tag: string | null) => void;
  getEntriesByDate: (date: Date) => TimeEntry[];
  getFilteredEntries: () => TimeEntry[];
  getTotalTime: (date: Date) => number;
  getCategoryStats: () => Record<string, number>;
  getTagStats: () => Record<string, number>;
}

export const useTimeTrackerStore = create<TimeTrackerState>((set, get) => ({
  entries: [],
  activeEntry: null,
  selectedDate: new Date(),
  filterCategory: null,
  filterTag: null,

  startTracking: (task, category, description, tags) => {
    const { activeEntry } = get();
    if (activeEntry) {
      get().stopTracking();
    }

    const newEntry: TimeEntry = {
      id: Date.now().toString(),
      task,
      category,
      startTime: new Date(),
      endTime: null,
      duration: 0,
      description,
      tags,
    };

    set({ activeEntry: newEntry });
  },

  stopTracking: () => {
    const { activeEntry } = get();
    if (!activeEntry) return;

    const endTime = new Date();
    const duration = Math.round(
      (endTime.getTime() - activeEntry.startTime.getTime()) / 60000
    );

    const completedEntry: TimeEntry = {
      ...activeEntry,
      endTime,
      duration,
    };

    set((state) => ({
      entries: [...state.entries, completedEntry],
      activeEntry: null,
    }));
  },

  addEntry: (entry) => {
    const newEntry: TimeEntry = {
      ...entry,
      id: Date.now().toString(),
    };
    set((state) => ({
      entries: [...state.entries, newEntry],
    }));
  },

  updateEntry: (id, updates) => {
    set((state) => ({
      entries: state.entries.map((e) =>
        e.id === id ? { ...e, ...updates } : e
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

  setFilterCategory: (category) => {
    set({ filterCategory: category });
  },

  setFilterTag: (tag) => {
    set({ filterTag: tag });
  },

  getEntriesByDate: (date) => {
    const { entries } = get();
    return entries.filter((e) => isSameDay(new Date(e.startTime), date));
  },

  getFilteredEntries: () => {
    const { entries, filterCategory, filterTag } = get();
    let filtered = [...entries];

    if (filterCategory) {
      filtered = filtered.filter((e) => e.category === filterCategory);
    }

    if (filterTag) {
      filtered = filtered.filter((e) => e.tags.includes(filterTag));
    }

    return filtered.sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  },

  getTotalTime: (date) => {
    const entries = get().getEntriesByDate(date);
    return entries.reduce((sum, e) => sum + e.duration, 0);
  },

  getCategoryStats: () => {
    const { entries } = get();
    const stats: Record<string, number> = {};
    entries.forEach((e) => {
      stats[e.category] = (stats[e.category] || 0) + e.duration;
    });
    return stats;
  },

  getTagStats: () => {
    const { entries } = get();
    const stats: Record<string, number> = {};
    entries.forEach((e) => {
      e.tags.forEach((tag) => {
        stats[tag] = (stats[tag] || 0) + e.duration;
      });
    });
    return stats;
  },
}));

