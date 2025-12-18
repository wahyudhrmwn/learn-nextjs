import { create } from 'zustand';
import { format, startOfMonth, endOfMonth, isSameMonth } from 'date-fns';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: Date;
  description: string;
  tags: string[];
  createdAt: Date;
}

interface ExpenseTrackerState {
  expenses: Expense[];
  selectedMonth: Date;
  filterCategory: string | null;
  filterTag: string | null;
  searchQuery: string;

  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  setSelectedMonth: (date: Date) => void;
  setFilterCategory: (category: string | null) => void;
  setFilterTag: (tag: string | null) => void;
  setSearchQuery: (query: string) => void;
  getExpensesByMonth: () => Expense[];
  getFilteredExpenses: () => Expense[];
  getCategoryStats: () => Record<string, { total: number; count: number }>;
  getTotalExpenses: () => number;
  getDailyExpenses: () => Record<string, number>;
}

const categories = [
  'Makanan & Minuman',
  'Transportasi',
  'Belanja',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Tagihan',
  'Lainnya',
];

export const useExpenseTrackerStore = create<ExpenseTrackerState>((set, get) => ({
  expenses: [],
  selectedMonth: new Date(),
  filterCategory: null,
  filterTag: null,
  searchQuery: '',

  addExpense: (expense) => {
    const newExpense: Expense = {
      ...expense,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    set((state) => ({
      expenses: [...state.expenses, newExpense],
    }));
  },

  updateExpense: (id, updates) => {
    set((state) => ({
      expenses: state.expenses.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    }));
  },

  deleteExpense: (id) => {
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    }));
  },

  setSelectedMonth: (date) => {
    set({ selectedMonth: date });
  },

  setFilterCategory: (category) => {
    set({ filterCategory: category });
  },

  setFilterTag: (tag) => {
    set({ filterTag: tag });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  getExpensesByMonth: () => {
    const { expenses, selectedMonth } = get();
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    
    return expenses.filter((e) => {
      const expenseDate = new Date(e.date);
      return expenseDate >= monthStart && expenseDate <= monthEnd;
    });
  },

  getFilteredExpenses: () => {
    const expenses = get().getExpensesByMonth();
    const { filterCategory, filterTag, searchQuery } = get();
    
    let filtered = [...expenses];

    if (filterCategory) {
      filtered = filtered.filter((e) => e.category === filterCategory);
    }

    if (filterTag) {
      filtered = filtered.filter((e) => e.tags.includes(filterTag));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.description.toLowerCase().includes(query)
      );
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getCategoryStats: () => {
    const expenses = get().getExpensesByMonth();
    const stats: Record<string, { total: number; count: number }> = {};
    
    expenses.forEach((e) => {
      if (!stats[e.category]) {
        stats[e.category] = { total: 0, count: 0 };
      }
      stats[e.category].total += e.amount;
      stats[e.category].count += 1;
    });

    return stats;
  },

  getTotalExpenses: () => {
    const expenses = get().getExpensesByMonth();
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  },

  getDailyExpenses: () => {
    const expenses = get().getExpensesByMonth();
    const daily: Record<string, number> = {};
    
    expenses.forEach((e) => {
      const dateKey = format(new Date(e.date), 'yyyy-MM-dd');
      daily[dateKey] = (daily[dateKey] || 0) + e.amount;
    });

    return daily;
  },
}));

