import { create } from 'zustand';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

// Interface untuk Transaction
export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: Date;
  tags: string[];
  currency: string;
  recurring?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    endDate?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Interface untuk Budget
export interface Budget {
  id: string;
  category: string;
  amount: number;
  period: 'monthly' | 'yearly';
  startDate: Date;
  endDate?: Date;
  currency: string;
  createdAt: Date;
}

// Interface untuk Category
export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon?: string;
  color?: string;
}

// Interface untuk Filter
export interface TransactionFilter {
  type?: 'income' | 'expense' | 'all';
  category?: string;
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  searchQuery?: string;
  minAmount?: number;
  maxAmount?: number;
  currency?: string;
}

// Interface untuk State
interface FinancialNotesState {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  filters: TransactionFilter;
  selectedTransaction: Transaction | null;
  editingTransaction: Transaction | null;
  viewMode: 'list' | 'grid';
  currency: string;
  hasDummyData: boolean;

  // Transaction Actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionById: (id: string) => Transaction | undefined;
  setSelectedTransaction: (transaction: Transaction | null) => void;
  setEditingTransaction: (transaction: Transaction | null) => void;

  // Budget Actions
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  getBudgetById: (id: string) => Budget | undefined;

  // Category Actions
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  getCategoryById: (id: string) => Category | undefined;

  // Filter Actions
  setFilters: (filters: Partial<TransactionFilter>) => void;
  resetFilters: () => void;
  getFilteredTransactions: () => Transaction[];

  // View Actions
  setViewMode: (mode: 'list' | 'grid') => void;
  setCurrency: (currency: string) => void;

  // Statistics
  getTotalIncome: (dateRange?: { start: Date; end: Date }) => number;
  getTotalExpense: (dateRange?: { start: Date; end: Date }) => number;
  getBalance: (dateRange?: { start: Date; end: Date }) => number;
  getTransactionsByCategory: (type: 'income' | 'expense', dateRange?: { start: Date; end: Date }) => Record<string, number>;
  getTransactionsByMonth: () => Record<string, { income: number; expense: number }>;
  getBudgetStatus: () => Record<string, { budget: number; spent: number; remaining: number; percentage: number }>;

  // Recurring Transactions
  processRecurringTransactions: () => void;

  // Export
  exportToCSV: () => string;
  exportToJSON: () => string;

  // Dummy Data
  generateDummyData: () => void;
}

// Default Categories
const defaultCategories: Category[] = [
  // Income Categories
  { id: 'inc-salary', name: 'Gaji', type: 'income', icon: '💰', color: '#10b981' },
  { id: 'inc-business', name: 'Bisnis', type: 'income', icon: '💼', color: '#3b82f6' },
  { id: 'inc-investment', name: 'Investasi', type: 'income', icon: '📈', color: '#8b5cf6' },
  { id: 'inc-freelance', name: 'Freelance', type: 'income', icon: '💻', color: '#06b6d4' },
  { id: 'inc-other', name: 'Lainnya', type: 'income', icon: '💵', color: '#6366f1' },
  
  // Expense Categories
  { id: 'exp-food', name: 'Makanan', type: 'expense', icon: '🍔', color: '#ef4444' },
  { id: 'exp-transport', name: 'Transportasi', type: 'expense', icon: '🚗', color: '#f59e0b' },
  { id: 'exp-shopping', name: 'Belanja', type: 'expense', icon: '🛍️', color: '#ec4899' },
  { id: 'exp-bills', name: 'Tagihan', type: 'expense', icon: '📄', color: '#14b8a6' },
  { id: 'exp-entertainment', name: 'Hiburan', type: 'expense', icon: '🎬', color: '#a855f7' },
  { id: 'exp-health', name: 'Kesehatan', type: 'expense', icon: '🏥', color: '#f97316' },
  { id: 'exp-education', name: 'Pendidikan', type: 'expense', icon: '📚', color: '#06b6d4' },
  { id: 'exp-housing', name: 'Perumahan', type: 'expense', icon: '🏠', color: '#64748b' },
  { id: 'exp-other', name: 'Lainnya', type: 'expense', icon: '💸', color: '#6b7280' },
];

// Helper untuk generate dummy data
const generateDummyTransactions = (): Transaction[] => {
  const transactions: Transaction[] = [];
  const now = new Date();
  const categories = defaultCategories;
  
  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  // Generate transactions untuk 6 bulan terakhir
  for (let month = 0; month < 6; month++) {
    const monthDate = subMonths(now, month);
    const startDate = startOfMonth(monthDate);
    const endDate = endOfMonth(monthDate);
    
    // Income transactions (5-10 per bulan)
    const incomeCount = Math.floor(Math.random() * 6) + 5;
    for (let i = 0; i < incomeCount; i++) {
      const randomDay = Math.floor(Math.random() * 28) + 1;
      const date = new Date(startDate);
      date.setDate(randomDay);
      date.setHours(Math.floor(Math.random() * 12) + 8);
      
      const category = incomeCategories[Math.floor(Math.random() * incomeCategories.length)];
      const amount = Math.floor(Math.random() * 5000000) + 1000000; // 1M - 6M
      
      transactions.push({
        id: `inc-${month}-${i}-${Date.now()}`,
        type: 'income',
        amount,
        category: category.id,
        description: `${category.name} - ${['Pembayaran', 'Transfer', 'Bonus', 'Komisi'][Math.floor(Math.random() * 4)]}`,
        date,
        tags: ['bulanan', 'rutin'],
        currency: 'IDR',
        createdAt: date,
        updatedAt: date,
      });
    }

    // Expense transactions (15-30 per bulan)
    const expenseCount = Math.floor(Math.random() * 16) + 15;
    for (let i = 0; i < expenseCount; i++) {
      const randomDay = Math.floor(Math.random() * 28) + 1;
      const date = new Date(startDate);
      date.setDate(randomDay);
      date.setHours(Math.floor(Math.random() * 16) + 6);
      
      const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
      const amount = Math.floor(Math.random() * 500000) + 10000; // 10K - 510K
      
      transactions.push({
        id: `exp-${month}-${i}-${Date.now()}`,
        type: 'expense',
        amount,
        category: category.id,
        description: `${category.name} - ${['Pembelian', 'Pembayaran', 'Biaya', 'Tagihan'][Math.floor(Math.random() * 4)]}`,
        date,
        tags: ['rutin', 'kebutuhan'],
        currency: 'IDR',
        createdAt: date,
        updatedAt: date,
      });
    }
  }

  // Sort by date (newest first)
  transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
  
  return transactions;
};

const generateDummyBudgets = (): Budget[] => {
  const budgets: Budget[] = [];
  const now = new Date();
  const expenseCategories = defaultCategories.filter(c => c.type === 'expense');
  
  // Generate budgets untuk beberapa kategori
  const budgetCategories = expenseCategories.slice(0, 5);
  
  budgetCategories.forEach((category, index) => {
    const startDate = startOfMonth(subMonths(now, index));
    const endDate = endOfMonth(now);
    const amount = Math.floor(Math.random() * 2000000) + 500000; // 500K - 2.5M
    
    budgets.push({
      id: `budget-${category.id}-${Date.now()}`,
      category: category.id,
      amount,
      period: 'monthly',
      startDate,
      endDate,
      currency: 'IDR',
      createdAt: new Date(),
    });
  });
  
  return budgets;
};

export const useFinancialNotesStore = create<FinancialNotesState>((set, get) => ({
  // Initial state
  transactions: [],
  budgets: [],
  categories: defaultCategories,
  filters: {
    type: 'all',
  },
  selectedTransaction: null,
  editingTransaction: null,
  viewMode: 'list',
  currency: 'IDR',
  hasDummyData: false,

  // Add Transaction
  addTransaction: (transactionData) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      transactions: [newTransaction, ...state.transactions],
    }));
  },

  // Update Transaction
  updateTransaction: (id, updates) => {
    set((state) => ({
      transactions: state.transactions.map((txn) =>
        txn.id === id
          ? { ...txn, ...updates, updatedAt: new Date() }
          : txn
      ),
    }));
  },

  // Delete Transaction
  deleteTransaction: (id) => {
    set((state) => ({
      transactions: state.transactions.filter((txn) => txn.id !== id),
      selectedTransaction: state.selectedTransaction?.id === id ? null : state.selectedTransaction,
      editingTransaction: state.editingTransaction?.id === id ? null : state.editingTransaction,
    }));
  },

  // Get Transaction by ID
  getTransactionById: (id) => {
    return get().transactions.find((txn) => txn.id === id);
  },

  // Set Selected Transaction
  setSelectedTransaction: (transaction) => {
    set({ selectedTransaction: transaction });
  },

  // Set Editing Transaction
  setEditingTransaction: (transaction) => {
    set({ editingTransaction: transaction });
  },

  // Add Budget
  addBudget: (budgetData) => {
    const newBudget: Budget = {
      ...budgetData,
      id: `budget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    };
    
    set((state) => ({
      budgets: [...state.budgets, newBudget],
    }));
  },

  // Update Budget
  updateBudget: (id, updates) => {
    set((state) => ({
      budgets: state.budgets.map((budget) =>
        budget.id === id ? { ...budget, ...updates } : budget
      ),
    }));
  },

  // Delete Budget
  deleteBudget: (id) => {
    set((state) => ({
      budgets: state.budgets.filter((budget) => budget.id !== id),
    }));
  },

  // Get Budget by ID
  getBudgetById: (id) => {
    return get().budgets.find((budget) => budget.id === id);
  },

  // Add Category
  addCategory: (categoryData) => {
    const newCategory: Category = {
      ...categoryData,
      id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    
    set((state) => ({
      categories: [...state.categories, newCategory],
    }));
  },

  // Update Category
  updateCategory: (id, updates) => {
    set((state) => ({
      categories: state.categories.map((cat) =>
        cat.id === id ? { ...cat, ...updates } : cat
      ),
    }));
  },

  // Delete Category
  deleteCategory: (id) => {
    set((state) => ({
      categories: state.categories.filter((cat) => cat.id !== id),
    }));
  },

  // Get Category by ID
  getCategoryById: (id) => {
    return get().categories.find((cat) => cat.id === id);
  },

  // Set Filters
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  // Reset Filters
  resetFilters: () => {
    set({ filters: { type: 'all' } });
  },

  // Get Filtered Transactions
  getFilteredTransactions: () => {
    const { transactions, filters } = get();
    
    return transactions.filter((txn) => {
      // Type filter
      if (filters.type && filters.type !== 'all' && txn.type !== filters.type) {
        return false;
      }
      
      // Category filter
      if (filters.category && txn.category !== filters.category) {
        return false;
      }
      
      // Tags filter
      if (filters.tags && filters.tags.length > 0) {
        const hasTag = filters.tags.some((tag) => txn.tags.includes(tag));
        if (!hasTag) return false;
      }
      
      // Date range filter
      if (filters.dateRange) {
        const txnDate = new Date(txn.date);
        if (txnDate < filters.dateRange.start || txnDate > filters.dateRange.end) {
          return false;
        }
      }
      
      // Search query
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesDescription = txn.description.toLowerCase().includes(query);
        const matchesCategory = get().getCategoryById(txn.category)?.name.toLowerCase().includes(query);
        if (!matchesDescription && !matchesCategory) return false;
      }
      
      // Amount range
      if (filters.minAmount !== undefined && txn.amount < filters.minAmount) {
        return false;
      }
      if (filters.maxAmount !== undefined && txn.amount > filters.maxAmount) {
        return false;
      }
      
      // Currency filter
      if (filters.currency && txn.currency !== filters.currency) {
        return false;
      }
      
      return true;
    });
  },

  // Set View Mode
  setViewMode: (mode) => {
    set({ viewMode: mode });
  },

  // Set Currency
  setCurrency: (currency) => {
    set({ currency });
  },

  // Get Total Income
  getTotalIncome: (dateRange) => {
    const { transactions } = get();
    let filtered = transactions.filter((txn) => txn.type === 'income');
    
    if (dateRange) {
      filtered = filtered.filter((txn) => {
        const txnDate = new Date(txn.date);
        return txnDate >= dateRange.start && txnDate <= dateRange.end;
      });
    }
    
    return filtered.reduce((sum, txn) => sum + txn.amount, 0);
  },

  // Get Total Expense
  getTotalExpense: (dateRange) => {
    const { transactions } = get();
    let filtered = transactions.filter((txn) => txn.type === 'expense');
    
    if (dateRange) {
      filtered = filtered.filter((txn) => {
        const txnDate = new Date(txn.date);
        return txnDate >= dateRange.start && txnDate <= dateRange.end;
      });
    }
    
    return filtered.reduce((sum, txn) => sum + txn.amount, 0);
  },

  // Get Balance
  getBalance: (dateRange) => {
    return get().getTotalIncome(dateRange) - get().getTotalExpense(dateRange);
  },

  // Get Transactions by Category
  getTransactionsByCategory: (type, dateRange) => {
    const { transactions } = get();
    let filtered = transactions.filter((txn) => txn.type === type);
    
    if (dateRange) {
      filtered = filtered.filter((txn) => {
        const txnDate = new Date(txn.date);
        return txnDate >= dateRange.start && txnDate <= dateRange.end;
      });
    }
    
    const grouped: Record<string, number> = {};
    filtered.forEach((txn) => {
      grouped[txn.category] = (grouped[txn.category] || 0) + txn.amount;
    });
    
    return grouped;
  },

  // Get Transactions by Month
  getTransactionsByMonth: () => {
    const { transactions } = get();
    const grouped: Record<string, { income: number; expense: number }> = {};
    
    transactions.forEach((txn) => {
      const monthKey = format(new Date(txn.date), 'yyyy-MM');
      if (!grouped[monthKey]) {
        grouped[monthKey] = { income: 0, expense: 0 };
      }
      grouped[monthKey][txn.type] += txn.amount;
    });
    
    return grouped;
  },

  // Get Budget Status
  getBudgetStatus: () => {
    const { budgets, transactions } = get();
    const now = new Date();
    const status: Record<string, { budget: number; spent: number; remaining: number; percentage: number }> = {};
    
    budgets.forEach((budget) => {
      const startDate = budget.startDate;
      const endDate = budget.endDate || now;
      
      const spent = transactions
        .filter((txn) => 
          txn.type === 'expense' &&
          txn.category === budget.category &&
          new Date(txn.date) >= startDate &&
          new Date(txn.date) <= endDate
        )
        .reduce((sum, txn) => sum + txn.amount, 0);
      
      const remaining = budget.amount - spent;
      const percentage = (spent / budget.amount) * 100;
      
      status[budget.category] = {
        budget: budget.amount,
        spent,
        remaining,
        percentage,
      };
    });
    
    return status;
  },

  // Process Recurring Transactions
  processRecurringTransactions: () => {
    const { transactions } = get();
    const now = new Date();
    const newTransactions: Transaction[] = [];
    
    transactions.forEach((txn) => {
      if (txn.recurring?.enabled) {
        const lastDate = new Date(txn.date);
        let nextDate: Date;
        
        switch (txn.recurring.frequency) {
          case 'daily':
            nextDate = new Date(lastDate);
            nextDate.setDate(nextDate.getDate() + 1);
            break;
          case 'weekly':
            nextDate = new Date(lastDate);
            nextDate.setDate(nextDate.getDate() + 7);
            break;
          case 'monthly':
            nextDate = new Date(lastDate);
            nextDate.setMonth(nextDate.getMonth() + 1);
            break;
          case 'yearly':
            nextDate = new Date(lastDate);
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;
        }
        
        if (nextDate <= now && (!txn.recurring.endDate || nextDate <= txn.recurring.endDate)) {
          newTransactions.push({
            ...txn,
            id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            date: nextDate,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      }
    });
    
    if (newTransactions.length > 0) {
      set((state) => ({
        transactions: [...newTransactions, ...state.transactions],
      }));
    }
  },

  // Export to CSV
  exportToCSV: () => {
    const { transactions, categories } = get();
    const headers = ['Tanggal', 'Tipe', 'Kategori', 'Jumlah', 'Deskripsi', 'Tags', 'Mata Uang'];
    const rows = transactions.map((txn) => {
      const category = categories.find((c) => c.id === txn.category);
      return [
        format(new Date(txn.date), 'yyyy-MM-dd'),
        txn.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        category?.name || txn.category,
        txn.amount.toString(),
        txn.description,
        txn.tags.join(', '),
        txn.currency,
      ];
    });
    
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');
    
    return csvContent;
  },

  // Export to JSON
  exportToJSON: () => {
    const { transactions, budgets, categories } = get();
    return JSON.stringify({
      transactions,
      budgets,
      categories,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  },

  // Generate Dummy Data
  generateDummyData: () => {
    const existingTransactions = get().transactions;
    const nonDummyTransactions = existingTransactions.filter(txn => !txn.id.startsWith('dummy-') && !txn.id.startsWith('inc-') && !txn.id.startsWith('exp-'));
    
    const dummyTransactions = generateDummyTransactions();
    const dummyBudgets = generateDummyBudgets();
    
    set({
      transactions: [...nonDummyTransactions, ...dummyTransactions],
      budgets: [...get().budgets, ...dummyBudgets],
      hasDummyData: true,
    });
  },
}));

