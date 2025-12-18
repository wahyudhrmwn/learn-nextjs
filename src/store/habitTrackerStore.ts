import { create } from 'zustand';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

export interface Habit {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: Date;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: Date;
  completed: boolean;
}

interface HabitTrackerState {
  habits: Habit[];
  logs: HabitLog[];
  selectedDate: Date;
  selectedWeek: Date;

  addHabit: (name: string, color: string, icon: string) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (habitId: string, date: Date) => void;
  setSelectedDate: (date: Date) => void;
  setSelectedWeek: (date: Date) => void;
  isHabitCompleted: (habitId: string, date: Date) => boolean;
  getHabitStreak: (habitId: string) => number;
  getWeekDates: () => Date[];
  getHabitStats: (habitId: string) => { total: number; completed: number; percentage: number };
}

const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const useHabitTrackerStore = create<HabitTrackerState>((set, get) => ({
  habits: [],
  logs: [],
  selectedDate: new Date(),
  selectedWeek: new Date(),

  addHabit: (name, color, icon) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      color: color || defaultColors[Math.floor(Math.random() * defaultColors.length)],
      icon,
      createdAt: new Date(),
    };
    set((state) => ({
      habits: [...state.habits, newHabit],
    }));
  },

  updateHabit: (id, updates) => {
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === id ? { ...h, ...updates } : h
      ),
    }));
  },

  deleteHabit: (id) => {
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== id),
      logs: state.logs.filter((l) => l.habitId !== id),
    }));
  },

  toggleHabitLog: (habitId, date) => {
    const { logs } = get();
    const dateStr = format(date, 'yyyy-MM-dd');
    const existingLog = logs.find(
      (l) => l.habitId === habitId && format(l.date, 'yyyy-MM-dd') === dateStr
    );

    if (existingLog) {
      set((state) => ({
        logs: state.logs.map((l) =>
          l.id === existingLog.id
            ? { ...l, completed: !l.completed }
            : l
        ),
      }));
    } else {
      const newLog: HabitLog = {
        id: Date.now().toString(),
        habitId,
        date,
        completed: true,
      };
      set((state) => ({
        logs: [...state.logs, newLog],
      }));
    }
  },

  setSelectedDate: (date) => {
    set({ selectedDate: date });
  },

  setSelectedWeek: (date) => {
    set({ selectedWeek: date });
  },

  isHabitCompleted: (habitId, date) => {
    const { logs } = get();
    const dateStr = format(date, 'yyyy-MM-dd');
    const log = logs.find(
      (l) => l.habitId === habitId && format(l.date, 'yyyy-MM-dd') === dateStr
    );
    return log?.completed || false;
  },

  getHabitStreak: (habitId) => {
    const { logs } = get();
    const sortedLogs = logs
      .filter((l) => l.habitId === habitId && l.completed)
      .map((l) => new Date(l.date))
      .sort((a, b) => b.getTime() - a.getTime());

    if (sortedLogs.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sortedLogs.length; i++) {
      const logDate = new Date(sortedLogs[i]);
      logDate.setHours(0, 0, 0, 0);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);

      if (isSameDay(logDate, expectedDate)) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  },

  getWeekDates: () => {
    const { selectedWeek } = get();
    const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  },

  getHabitStats: (habitId) => {
    const { logs } = get();
    const habitLogs = logs.filter((l) => l.habitId === habitId);
    const completed = habitLogs.filter((l) => l.completed).length;
    const total = habitLogs.length || 1;
    return {
      total,
      completed,
      percentage: Math.round((completed / total) * 100),
    };
  },
}));

